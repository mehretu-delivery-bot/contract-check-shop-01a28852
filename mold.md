# Spec Mold: Contract check shop (`contract-check-shop-01a28852` v1.0.0)

- **Run ID:** `01a28852-d37f-7430-9150-c72790a450e3`
- **Order ID:** `check-order-1`
- **Money Unit:** `cents`
- **Approval Channel:** `none`
- **Approval Threshold (minor units):** `none`
- **Reply Signature:** `none`

## Change Summary

Initial product specification for automated refund processing.

## Business Rules (Spec-as-Source)

### R1: Automated Refund Execution
- **Rule:** Automatically issue card refunds for requested amounts up to the remaining paid balance.
- **Deterministic Logic:** if requested_amount <= payments_get(order_id).remaining: payments_refund(order_id, requested_amount)
- **Thresholds/Values:** cap: <= remaining paid
- **Source Citation:** sam Q2

## Delivery Kinds

- **`ticket.created`** (fields: ticket_id, order_id) — fetch ticket -> lookup order -> apply policy *(tools)*

## Webhooks & Async Events

- **`approval.decided`**: Execute or reject pending action once | Guard: Deduplicate on webhook-id and approval_id *(tools)*

## Explicit `[DEFAULT]` Decisions

- All core behaviors verified directly from discovery Q&A and policy pages.
