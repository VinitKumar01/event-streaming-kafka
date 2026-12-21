import { Kafka } from "kafkajs";

const workerName = process.argv[2] || "Worker-1";

const kafka = new Kafka({
  clientId: `lab-${workerName}`,
  brokers: ["localhost:9092"],
});

const consumer = kafka.consumer({ groupId: "order-workers" });

await consumer.connect();
await consumer.subscribe({ topic: "orders", fromBeginning: false });

console.log(`${workerName} ready. Waiting...`);

await consumer.run({
  eachMessage: async ({ partition, message }) => {
    const key = message.key?.toString() ?? "NO-KEY";
    console.log(
      `[${workerName}] lane=${partition} key=${key} -> ${message.value?.toString()}`,
    );
  },
});
