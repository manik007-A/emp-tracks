/*
 * Flink Job: Employee Activity Aggregator
 * 
 * Logic:
 * 1. Read JSON from Kafka 'raw_activity_events'
 * 2. Key by user_id
 * 3. Window: 5-minute Tumbling Window
 * 4. Aggregate:
 *    - Sum clicks, keypresses, scrolls
 *    - IF (sum > THRESHOLD OR mouse_moved) -> is_working = true
 * 5. Sink to Postgres:
 *    - Insert into 'activity_windows'
 *    - Upsert (ON CONFLICT) into 'daily_summaries' (incrementing totals)
 */

/* 
 * PSEUDO-CODE / REFERENCE IMPLEMENTATION 
 * (Requires Flink dependencies: flink-connector-kafka, flink-connector-jdbc, flink-json)
 */

import org.apache.flink.streaming.api.datastream.DataStream;
import org.apache.flink.streaming.api.environment.StreamExecutionEnvironment;
import org.apache.flink.streaming.connectors.kafka.FlinkKafkaConsumer;
import org.apache.flink.connector.jdbc.JdbcSink;
// ... other imports

public class ActivityAggregatorJob {

    public static void main(String[] args) throws Exception {
        final StreamExecutionEnvironment env = StreamExecutionEnvironment.getExecutionEnvironment();

        // 1. Kafka Source
        Properties properties = new Properties();
        properties.setProperty("bootstrap.servers", "kafka:29092");
        properties.setProperty("group.id", "flink-processor");

        DataStream<String> stream = env.addSource(new FlinkKafkaConsumer<>("raw_activity_events", new SimpleStringSchema(), properties));

        // 2. Parse JSON & Map to Object
        DataStream<ActivityEvent> events = stream.map(json -> parseJson(json));

        // 3. Process Window
        DataStream<ActivityWindowResult> windowedStats = events
            .keyBy(event -> event.userId)
            .window(TumblingProcessingTimeWindows.of(Time.minutes(5)))
            .aggregate(new ActivityAggregator());

        // 4. Sink to DB
        windowedStats.addSink(JdbcSink.sink(
            "INSERT INTO activity_windows (user_id, start_time, end_time, is_working, mouse_clicks, keypress_count, scroll_count) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (statement, acc) -> {
                statement.setObject(1, acc.userId);
                statement.setTimestamp(2, acc.windowStart);
                statement.setTimestamp(3, acc.windowEnd);
                statement.setBoolean(4, acc.isWorking);
                statement.setInt(5, acc.clicks);
                statement.setInt(6, acc.keypresses);
                statement.setInt(7, acc.scrolls);
            },
            JdbcExecutionOptions.builder().withBatchSize(100).build(),
            new JdbcConnectionOptions.JdbcConnectionOptionsBuilder()
                .withUrl("jdbc:postgresql://postgres:5432/emptracks")
                .withDriverName("org.postgresql.Driver")
                .withUsername("postgres")
                .withPassword("password")
                .build()
        ));
        
        // Secondary Sink: Update Daily Summary (Simplistic approach: Flink can do this, or a DB Trigger on activity_windows insert)
        // Here we prefer a SQL-based approach or a separate Flink stream that aggregates by day.
        // For simplicity in this artifact, we assume the DB sink above is sufficient for granular data, 
        // and a nightly job or a DB trigger updates daily_summaries.
        
        env.execute("WFH Activity Tracker");
    }

    // Aggregator Class
    public static class ActivityAggregator implements AggregateFunction<ActivityEvent, ActivityAccumulator, ActivityWindowResult> {
        @Override
        public ActivityAccumulator createAccumulator() {
            return new ActivityAccumulator();
        }

        @Override
        public ActivityAccumulator add(ActivityEvent value, ActivityAccumulator accumulator) {
            accumulator.clicks += value.metrics.clickCount;
            accumulator.keypresses += value.metrics.keypressCount;
            accumulator.scrolls += value.metrics.scrollCount;
            if (value.metrics.mouseMoves) accumulator.hasMovement = true;
            return accumulator;
        }

        @Override
        public ActivityWindowResult getResult(ActivityAccumulator acc) {
            boolean isWorking = acc.hasMovement || (acc.clicks + acc.keypresses + acc.scrolls > 0);
            return new ActivityWindowResult(acc.userId, isWorking, acc.clicks, acc.keypresses, acc.scrolls);
        }

        @Override
        public ActivityAccumulator merge(ActivityAccumulator a, ActivityAccumulator b) {
            a.clicks += b.clicks;
            // ... merge others
            return a;
        }
    }
}
