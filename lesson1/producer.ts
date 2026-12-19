import { Kafka } from "kafkajs";

const kafka = new Kafka({
  clientId: "lab-producer",
  brokers: ["localhost:9092"],
});

const producer = kafka.producer();
await producer.connect();

for (let i = 1; i <= 3; i++) {
  await producer.send({
    topic: "orders",
    messages: [{ key: `user-${i}`, value: `Order #${i} placed` }],
  });
  console.log(`Sent Order #${i}`);
}

await producer.disconnect();
