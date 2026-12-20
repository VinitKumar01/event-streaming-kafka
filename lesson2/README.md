### The cheat sheet (10 words or less)

- **Consumer group:** Team sharing the same `groupId` to split work.
- **Same `groupId`:** Each message goes to only one worker.
- **Different `groupId`:** Every group gets its own copy of messages.
- **Lane limit:** 1 partition goes to 1 worker per group.
- **Idle worker:** Extra workers sit idle if workers exceed partitions.
- **Rebalance:** Automatic lane handoff when a worker joins or leaves.

---

Check how many lanes (partitions) `orders` has:

```bash
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh \
  --describe \
  --topic orders \
  --bootstrap-server localhost:9092
```

If `PartitionCount` is `1`, increase it to `2` (Kafka lets you increase partitions, not decrease them):

```bash
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh \
  --alter \
  --topic orders \
  --bootstrap-server localhost:9092 \
  --partitions 2
```

---

Run it. Open **three terminals**

1. **Terminal 1 (start Worker-A):**

   ```bash
   bun run consumer.ts Worker-A
   ```

2. **Terminal 2 (start Worker-B):**

   ```bash
   bun run consumer.ts Worker-B
   ```

3. **Terminal 3 (send 10 messages):**

   ```bash
   bun run producer.ts
   ```

_(Each worker takes one lane—no duplicates.)_

---

### Bonus: Test a rebalance

1. Stop **Worker-B** with `Ctrl + C`.
2. Run `bun run producer.ts` again in **Terminal 3**.
3. Watch **Worker-A** automatically take over both lanes (`0` and `1`).
