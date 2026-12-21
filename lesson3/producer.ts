import { Kafka } from "kafkajs";

const mode = process.argv[2] || "with-key"; // "no-key" or "with-key"
const useKey = mode === "with-key";

const kafka = new Kafka({
  clientId: "lab-producer",
  brokers: ["localhost:9092"],
});

const producer = kafka.producer();
await producer.connect();

const users = ["user-1", "user-2", "user-3", "user-4"];
const steps = ["1.Created", "2.Paid", "3.Shipped"];

for (const step of steps) {
  for (const user of users) {
    await producer.send({
      topic: "orders",
      messages: [
        {
          key: useKey ? user : null,
          value: `${user} -> ${step}`,
        },
      ],
    });
  }
}

console.log(`Sent 12 events in [${mode}] mode.`);
await producer.disconnect();
