# Lesson 4: Offsets, Commits & Crash Recovery

### The cheat sheet (10 words or less)

- **Offset:** The line number of a message in a partition.
- **Commit:** Saving a bookmark of the last message you finished.
- **Auto-commit:** Kafka saves your bookmark automatically every few seconds.
- **Manual commit:** Your code saves the bookmark only after work succeeds.
- **At-least-once:** Crash before commit means the message is processed again.
- **Replay:** Moving your bookmark back to re-read old messages.

---

Start Kafka:

```bash
docker compose up -d
```

Check that it's running:

```bash
docker compose ps
```

---

Create the `payments` topic with **1 lane (partition)** (safe to run even if it already exists):

```bash
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh \
  --create \
  --if-not-exists \
  --topic payments \
  --bootstrap-server localhost:9092 \
  --partitions 1 \
  --replication-factor 1
```

---

Run the crash recovery experiment:

1. **Send 5 payments:**

   ```bash
   bun run producer.ts
   ```

2. **Start consumer in `crash` mode:**

   ```bash
   bun run consumer.ts crash
   ```

   _(Processes and commits Payment #1 and #2, then crashes on Payment #3 before committing.)_

3. **Restart consumer in `normal` mode:**

   ```bash
   bun run consumer.ts
   ```

   _(Skips #1 and #2, resumes directly at Payment #3, and finishes through #5.)_

---

### Bonus: Replay all messages from scratch

1. Stop the consumer with `Ctrl + C`.
2. Rewind the group's bookmark back to `offset=0`:

   ```bash
   docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh \
     --bootstrap-server localhost:9092 \
     --group payment-workers \
     --topic payments \
     --reset-offsets \
     --to-earliest \
     --execute
   ```

3. Start the consumer again to replay all 5 payments:

   ```bash
   bun run consumer.ts
   ```

---

Stop Kafka when done:

```bash
docker compose down
```

### Note

Kafka only lets you reset offsets when all consumers in that group are stopped.
