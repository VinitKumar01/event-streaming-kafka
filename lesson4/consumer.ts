import { Kafka } from "kafkajs";

const mode = process.argv[2] || "normal"; // "crash" or "normal"

const kafka = new Kafka({
  clientId: "lab-payment-consumer",
  brokers: ["localhost:9092"],
});

const consumer = kafka.consumer({ groupId: "payment-workers" });

await consumer.connect();
await consumer.subscribe({ topic: "payments", fromBeginning: true });

console.log(`Payment worker started in [${mode}] mode...`);

await consumer.run({
  autoCommit: false,
  eachMessage: async ({ topic, partition, message }) => {
    const value = message.value?.toString() ?? "";
    const offset = message.offset;

    console.log(`Processing offset=${offset} -> ${value}`);

    // Simulate a crash on Payment #3 BEFORE committing
    if (mode === "crash" && value === "Payment #3") {
      console.log("CRASH! App died before committing offset 2.");
      process.exit(1);
    }

    // Save bookmark to the NEXT offset only after work succeeds
    const nextOffset = (Number(offset) + 1).toString();
    await consumer.commitOffsets([{ topic, partition, offset: nextOffset }]);
    console.log(`Committed bookmark -> next offset is ${nextOffset}`);
  },
});
