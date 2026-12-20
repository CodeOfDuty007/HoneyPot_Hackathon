# M.A.N.T.I.S.

![An observation display with a timeline, a highlighted event and a session trace](docs/monitor.svg)

**Malicious Agent Neutralization via Traps & Interactive Shells**

A hackathon prototype for observing activity in a controlled honeypot. The dashboard brings session events, timing and heuristic alerts into one view so a defender can examine what happened and when.

[Dashboard layout](backend/templates/index.html) · [Interface design](docs/frontend_design.md) · [Backend architecture](docs/backend_architecture.md)

## Read the dashboard

| View | Question it helps answer |
| --- | --- |
| Session timeline | In what order did the events occur? |
| Activity stream | What did the sensor record during the session? |
| Timing and alerts | Which intervals or patterns deserve a closer look? |

A timing pattern alone cannot identify an actor or establish intent. Review the sequence of events alongside the alert before drawing conclusions. Network delay, pasted input and assistive tools can all affect cadence.

## Project structure

The [backend](backend/) uses Flask and Socket.IO to deliver observations to a browser. The [HTML template](backend/templates/index.html), [styles](backend/static/css/) and [JavaScript](backend/static/js/) make up the interface. The [design documents](docs/) describe the components and their responsibilities.

## Scope and privacy

This is a demonstration for an isolated, authorized lab. Keep it separate from production systems and real user traffic. Session records can contain personal data and credentials. Use fictional examples in demos, restrict access to logs and remove identifying details before sharing screenshots.
