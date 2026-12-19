import { Kafka } from "kafkajs";

const kafka = new Kafka({
  clientId: "lab-consumer",
  brokers: ["localhost:9092"],
});

const consumer = kafka.consumer({ groupId: "order-workers" });

await consumer.connect();
await consumer.subscribe({ topic: "orders", fromBeginning: true });

console.log("Waiting for orders...");

await consumer.run({
  eachMessage: async ({ partition, message }) => {
    console.log({
      partition,
      offset: message.offset,
      value: message.value?.toString(),
    });
  },
});
