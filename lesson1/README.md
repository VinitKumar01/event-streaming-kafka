### The cheat sheet (10 words or less)

- **Message stream:** A continuous, non-stop flow of events.
- **Kafka:** A giant, durable inbox that stores those events.
- **Producer:** App that sends events into Kafka.
- **Consumer:** App that reads events from Kafka.
- **Topic:** A named folder for one type of event.
- **Partition:** A lane inside a topic for parallel speed.
- **Offset:** The line number of a message in a lane.
- **Consumer group:** A team splitting the reading work together.

---

Start it up:

```bash
docker compose up -d
```

Check that it's running:

```bash
docker compose ps
```

---

Create your first Topic. Think of this as creating a folder named `orders` with **2 lanes (partitions)**.

```bash
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh \
  --create \
  --topic orders \
  --bootstrap-server localhost:9092 \
  --partitions 2 \
  --replication-factor 1
```

---

Run it. Open **two terminals**

1. **Terminal 1 (start listening):**

   ```bash
   bun run consumer.ts
   ```

2. **Terminal 2 (send messages):**

   ```bash
   bun run producer.ts
   ```
