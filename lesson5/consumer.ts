import { Kafka } from "kafkajs";

const service = process.argv[2] || "billing";

const delays: Record<string, number> = {
  billing: 0,
  email: 400,
  analytics: 1500,
};

const kafka = new Kafka({
  clientId: `${service}-client`,
  brokers: ["localhost:9092"],
});

// Different groupId per service = every service gets its own full copy
const consumer = kafka.consumer({ groupId: `${service}-group` });

await consumer.connect();
await consumer.subscribe({ topic: "checkout-events", fromBeginning: true });

console.log(`[${service}] listening with groupId="${service}-group"...`);

await consumer.run({
  eachMessage: async ({ partition, message }) => {
    const event = JSON.parse(message.value?.toString() || "{}");
    const delay = delays[service] ?? 0;

    if (delay > 0) await Bun.sleep(delay);

    console.log(
      `[${service}] lane=${partition} offset=${message.offset} -> Order #${event.orderId} (₹${event.amount})`,
    );
  },
});
