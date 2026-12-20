import { Kafka } from "kafkajs";

const workerName = process.argv[2] || "Worker-1";

const kafka = new Kafka({
  clientId: `lab-${workerName}`,
  brokers: ["localhost:9092"],
});

// Same groupId = they form ONE team
const consumer = kafka.consumer({ groupId: "order-workers" });

await consumer.connect();
await consumer.subscribe({ topic: "orders", fromBeginning: false });

console.log(`${workerName} joined group "order-workers". Waiting...`);

await consumer.run({
  eachMessage: async ({ partition, message }) => {
    console.log(
      `[${workerName}] lane=${partition} offset=${message.offset} -> ${message.value?.toString()}`,
    );
  },
});
