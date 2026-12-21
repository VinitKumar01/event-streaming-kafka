# Lesson 3: Message Keys & Ordering

### The cheat sheet (10 words or less)

- **Message key:** A tag deciding which lane a message enters.
- **No key:** Messages spread across lanes with no order guarantee.
- **Same key:** Always lands in the same lane, in order.
- **Topic order:** No order guarantee across the whole topic.
- **Partition order:** Strict order guaranteed inside a single lane.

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

Create the `orders` topic with **2 lanes (partitions)** (safe to run even if it already exists):

```bash
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh \
  --create \
  --if-not-exists \
  --topic orders \
  --bootstrap-server localhost:9092 \
  --partitions 2 \
  --replication-factor 1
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

3. **Terminal 3 — Test 1 (no keys):**

   ```bash
   bun run producer.ts no-key
   ```

   _(Same user's events split across both lanes—order breaks.)_

4. **Terminal 3 — Test 2 (with keys):**

   ```bash
   bun run producer.ts with-key
   ```

   _(Same user's events stay in one lane—strict order preserved.)_

---

Stop Kafka when done:

```bash
docker compose down
```

### Note

Increasing a topic's partition count later changes the key-to-lane mapping for new messages.
