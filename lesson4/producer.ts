import { Kafka } from "kafkajs";

const kafka = new Kafka({
  clientId: "lab-producer",
  brokers: ["localhost:9092"],
});

const producer = kafka.producer();
await producer.connect();

for (let i = 1; i <= 5; i++) {
  await producer.send({
    topic: "payments",
    messages: [{ key: `pay-${i}`, value: `Payment #${i}` }],
  });
  console.log(`Sent Payment #${i}`);
}

await producer.disconnect();
