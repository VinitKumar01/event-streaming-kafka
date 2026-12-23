# Lesson 5: Fan-out (Pub-Sub) with Multiple Consumer Groups

### The cheat sheet (10 words or less)

- **Fan-out (Pub-Sub):** One event broadcast to many independent services at once.
- **Decoupling:** Producer never knows or cares who reads its events.
- **Independent offsets:** Each consumer group keeps its own separate bookmark.
- **Slow consumer:** One slow service never blocks faster services from reading.
- **Consumer lag:** Number of unread messages a group is behind by.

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

Create the `checkout-events` topic with **2 lanes (partitions)** (safe to run even if it already exists):

```bash
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh \
  --create \
  --if-not-exists \
  --topic checkout-events \
  --bootstrap-server localhost:9092 \
  --partitions 2 \
  --replication-factor 1
```

---

Run the fan-out experiment. Open **four terminals**

1. **Terminal 1 (start Billing — fast):**

   ```bash
   bun run consumer.ts billing
   ```

2. **Terminal 2 (start Email — medium):**

   ```bash
   bun run consumer.ts email
   ```

3. **Terminal 3 (publish 5 checkout events):**

   ```bash
   bun run producer.ts
   ```

   _(Both Billing and Email receive all 5 events and move at their own pace.)_

4. **Terminal 4 (start Analytics — joins late & runs slow):**

   Run this _after_ Billing and Email have finished:

   ```bash
   bun run consumer.ts analytics
   ```

   _(Still receives all 5 historical events from `offset=0` without blocking anyone.)_

---

### Bonus: Inspect each group's bookmark and lag

Check `billing-group` (already caught up, `LAG = 0`):

```bash
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh \
  --bootstrap-server localhost:9092 \
  --describe \
  --group billing-group
```

Check `analytics-group` (watch `LAG` shrink to `0` as it catches up):

```bash
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh \
  --bootstrap-server localhost:9092 \
  --describe \
  --group analytics-group
```

---

Stop Kafka when done:

```bash
docker compose down
```

### Note

Every consumer group tracks its own `CURRENT-OFFSET` and `LAG` independently, so adding a new service later never disrupts existing ones.
