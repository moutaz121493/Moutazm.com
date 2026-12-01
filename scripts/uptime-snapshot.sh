#!/bin/sh
# 30-day uptime of the Pi's web/DNS/port monitors from Uptime Kuma's DAILY AGGREGATES (stat_daily; raw heartbeats
# are kept only ~2 days). Writes src/content/uptime.json. Run on the Pi: sh scripts/uptime-snapshot.sh
set -e
T=$(mktemp -d); cp /home/pi/uptime-kuma/data/kuma.db* "$T"/
W="s.timestamp >= strftime('%s','now','start of day','-30 days') and s.timestamp < strftime('%s','now','start of day')"
sqlite3 -readonly -json "$T/kuma.db" "select date(s.timestamp,'unixepoch') d, sum(s.up) up, sum(s.down) down from stat_daily s join monitor m on m.id=s.monitor_id where m.active=1 and m.type!='push' and $W group by d order by d;" > "$T/days.json"
sqlite3 -readonly -json "$T/kuma.db" "select m.name, sum(s.up) up, sum(s.down) down from stat_daily s join monitor m on m.id=s.monitor_id where m.active=1 and m.type!='push' and $W group by m.id;" > "$T/mons.json"
python3 - "$T" <<'PY'
import json,sys,datetime
T=sys.argv[1]; days=json.load(open(f"{T}/days.json")); mons=json.load(open(f"{T}/mons.json"))
up=sum(d["up"] for d in days); down=sum(d["down"] for d in days)
low=min(mons,key=lambda m:m["up"]/(m["up"]+m["down"]))
out={"measured":datetime.date.today().isoformat(),"monitors":len(mons),"checks":up+down,"failed":down,"uptime":round(100*up/(up+down),3),
     "lowest":[low["name"],round(100*low["up"]/(low["up"]+low["down"]),2)],
     "days":[[d["d"],round(100*d["up"]/(d["up"]+d["down"]),3)] for d in days]}
json.dump(out,open("/home/pi/moutazm.com/src/content/uptime.json","w"))
print({k:v for k,v in out.items() if k!="days"}, len(days),"days")
PY
rm -rf "$T"
