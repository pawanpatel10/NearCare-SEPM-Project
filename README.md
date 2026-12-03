# NearCare-SEPM-Project
## Pickup reservations

Patients can request a quantity from a medicine search result and track it under **My pickups**. Pharmacy staff can open **Pickup requests** from Inventory Management. Confirmation deducts stock in the same Firestore transaction that confirms the request. Pending requests leave stock available, and cancellation or decline is available while a request is pending.

To enable the feature in a Firebase project, merge the `match /pickup_reservations/{pickupId}` block from [the pickup rules](firebase/pickup-reservations.rules) into the project's existing Firestore rules. Keep the existing collection rules. The search and request flows need authenticated reads of the inventory and pharmacy profiles, and confirmation needs the existing inventory-owner update permission for `stock`, `lastConfirmedPickupId`, and `updatedAt`. Check for broader overlapping rules that grant access to pickup documents before deploying the merged rules.
