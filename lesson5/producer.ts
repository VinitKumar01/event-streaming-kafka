import { Kafka } from "kafkajs";

const kafka = new Kafka({
  clientId: "checkout-producer",
  brokers: ["localhost:9092"],
});

const producer = kafka.producer();
await producer.connect();

for (let i = 1; i <= 5; i++) {
  const event = {
    orderId: i,
    user: `user-${i}`,
    amount: i * 500,
  };

  await producer.send({
    topic: "checkout-events",
    messages: [
      {
        key: event.user,
        value: JSON.stringify(event),
      },
    ],
  });

  console.log(`Published Order #${i} (₹${event.amount})`);
}

await producer.disconnect();
