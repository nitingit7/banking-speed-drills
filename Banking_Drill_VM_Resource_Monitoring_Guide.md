# Oracle Cloud Ubuntu VM — Resource Monitoring Guide

A practical, **read-only** guide to checking disk storage, RAM, CPU usage, and the space consumed by the **Banking Drill** PocketBase backend.

> **Environment:** Oracle Cloud Ubuntu VM · Banking Drill backend · PocketBase  
> **Safety:** The commands below inspect the VM. They do **not** delete files, alter the database, or restart services.

## Quick reference

| What to check | Command | Important result |
|---|---|---|
| Main disk storage | `df -h /` | `Size`, `Used`, `Avail`, `Use%` |
| RAM and swap | `free -h` | `Mem: available` and swap usage |
| CPU count | `nproc` | Available logical CPU cores |
| System load | `uptime` | 1-, 5-, and 15-minute load averages |
| Live CPU / memory | `top` | Processes and real-time resource usage |
| Banking Drill project size | `du -sh ~/projects/banking-speed-drills` | Total project directory size |
| PocketBase data size | `du -sh ~/projects/banking-speed-drills/pb_data` | Database and other PocketBase data |
| PocketBase database file | `du -h ~/projects/banking-speed-drills/pb_data/data.db` | On-disk size of the SQLite database |

## 1. Check available disk storage

```bash
df -h /
```

Example output (**illustrative only; not a live measurement**):

```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        45G   12G   33G  27% /
```

| Column | Meaning |
|---|---|
| `Size` | Total capacity of the filesystem |
| `Used` | Space currently used |
| `Avail` | Space available to non-root processes |
| `Use%` | Percentage of filesystem space used |

To see all mounted filesystems:

```bash
df -h
```

To check inode availability (useful when a disk contains very many small files):

```bash
df -i /
```

## 2. Check RAM and swap

```bash
free -h
```

Example output (**illustrative**):

```text
               total        used        free      shared  buff/cache   available
Mem:            12Gi       2.0Gi       1.0Gi       100Mi       9.0Gi        10Gi
Swap:           2.0Gi          0B       2.0Gi
```

**Focus on `Mem: available`, not just `free`.** Ubuntu uses spare RAM for cache and can reclaim much of it when applications need more memory.

- **`total`:** installed RAM.
- **`used`:** RAM currently in use.
- **`available`:** estimated RAM available to start or grow applications without swapping.
- **`Swap`:** disk-backed memory; sustained heavy swapping can slow the VM.

## 3. Check CPU and active processes

```bash
nproc
uptime
top
```

- `nproc` displays the number of logical CPUs available to the process.
- `uptime` shows uptime and load averages (over 1, 5, and 15 minutes).
- `top` shows live CPU and RAM usage. Press **`q`** to exit.

For a quick list of processes using the most RAM:

```bash
ps aux --sort=-%mem | head -n 11
```

> **Tip:** Compare sustained load with the number of available CPU cores. A short-lived spike during a question import is not automatically a problem.

## 4. Check Banking Drill and PocketBase storage

```bash
du -sh ~/projects/banking-speed-drills
du -sh ~/projects/banking-speed-drills/pb_data
du -h ~/projects/banking-speed-drills/pb_data/data.db
```

To find the largest immediate subdirectories of the project:

```bash
du -h --max-depth=1 ~/projects/banking-speed-drills 2>/dev/null | sort -h
```

**Why this matters:** Each Reasoning puzzle has five linked question records, and source arrangement images may be repeated as Base64 data. Database growth can therefore be larger than the size of the source PDF alone.

## 5. One command block: full VM resource report

Copy and paste this entire block into your Ubuntu SSH terminal:

```bash
echo "========== VM RESOURCE REPORT =========="
echo

echo "===== DISK STORAGE ====="
df -h /
echo

echo "===== DISK INODES ====="
df -i /
echo

echo "===== RAM AND SWAP ====="
free -h
echo

echo "===== CPU AND SYSTEM LOAD ====="
echo "CPU cores: $(nproc)"
uptime
echo

echo "===== BANKING DRILL STORAGE ====="
du -sh ~/projects/banking-speed-drills 2>/dev/null
du -sh ~/projects/banking-speed-drills/pb_data 2>/dev/null
du -h ~/projects/banking-speed-drills/pb_data/data.db 2>/dev/null
echo

echo "===== HOME DIRECTORY STORAGE ====="
du -sh ~ 2>/dev/null
echo

echo "===== TOP MEMORY-CONSUMING PROCESSES ====="
ps aux --sort=-%mem | head -n 11
echo

echo "========== REPORT COMPLETE =========="
```

If a particular project path does not exist, its size line may be blank; the other checks will still run.

## 6. Practical monitoring recommendations

| Resource | What to watch | Practical action |
|---|---|---|
| Disk space | Free disk space falling below roughly **15–20%** | Investigate which folders are growing before deleting anything |
| RAM | Consistently low `available` memory | Check large processes and whether swap is heavily used |
| Swap | Persistent or rapidly increasing swap usage | Check memory pressure and background processes |
| CPU | Sustained high CPU or high load | Check the top processes and whether imports or backups are running |
| PocketBase database | Rapid growth after question imports | Compare database size before and after each batch |

> **Important:** Do not delete PocketBase database files, SQLite WAL/SHM files, backups, or question assets just to reclaim space without first verifying their purpose and taking a reliable backup.

---

### Banking Drill project reminder

- **Frontend:** `https://bd.practiceking.in`
- **Backend API:** `https://bankdb.practiceking.in`
- **Backend project:** `~/projects/banking-speed-drills`
- **Database:** `~/projects/banking-speed-drills/pb_data/data.db`
- **Systemd service:** `banking-speed-drills`

**Recommended habit:** Run the full report before and after each large question-import batch, and retain the output for comparison.
