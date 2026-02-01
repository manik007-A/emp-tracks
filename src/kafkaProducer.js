const { Kafka } = require('kafkajs');

const kafka = new Kafka({
    clientId: 'emptracks-api',
    brokers: [(process.env.KAFKA_BROKER || 'localhost:9092')],
});

const producer = kafka.producer();

const connectProducer = async () => {
    try {
        await producer.connect();
        console.log('Kafka Producer connected');
    } catch (error) {
        console.error('Error connecting Kafka Producer:', error);
    }
};

const sendActivityEvent = async (eventData) => {
    try {
        await producer.send({
            topic: 'raw_activity_events',
            messages: [
                { key: eventData.user_id, value: JSON.stringify(eventData) },
            ],
        });
    } catch (error) {
        console.error('Error sending message to Kafka:', error);
        throw error;
    }
};

module.exports = {
    connectProducer,
    sendActivityEvent,
};
