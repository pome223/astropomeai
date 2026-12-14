# How much of a self-service dress rental shop can an AI agent run?

## Decisions, authority and evidence in MissionOS and the ATELIER digital twin

Two customers arrive at a dress rental shop at ten in the morning. Both want a medium. The first walks in. The second gets through the door at 10:32. Both leave with a dress. To an owner reading the rental ledger that evening, the day looks like a success.

What was the second customer waiting for? A package, a wash cycle, permission from the owner, or room to enter the shop? If she had asked how much longer it would take, what could the shop have told her?

We built **ATELIER**, a simulated dress rental shop with no attendant on the sales floor, to study questions like these. The simulation follows a garment from selection through rental and return until someone else can borrow it. **MissionOS** reads records from that shop, asks for decisions or work when needed, and checks what happened next.

![The simulated ATELIER floor. Fitting rooms are on the left, the rack is in the center and returns, inspection and washing are on the right.](assets/store.png)

*Figure 1. The simulated shop. The work behind the rack determines what the next visitor will be able to try on. This is a rendering of ATELIER.*

[Watch the English demonstration](https://youtu.be/FZyvzvwPGxo) · [Read the shop story](https://medium.com/@astropomeai/how-do-you-run-a-self-service-dress-rental-shop-244cbf9f15a1) · [Read the MissionOS research report](https://astropomeai.com/research/missionos-control-layer/)

## Abstract

We examine three design problems. How can a shop estimate supply for visitors who have yet to choose a garment? When a forecast fails, who can authorize a new plan, and whose response makes it feasible? What can the shop tell a customer using the evidence available at the time?

We retained three December 14, 2026 trials that used DeepSeek for decisions. One ended in a referral to the owner after a second inspection. Two reached the offer of another dress, simulated rental, return and restocking. Only one trial required an additional inspection before a recommendation. Combining these runs into a performance rate would obscure a change in policy.

For this article we rechecked four rentals from the two completed runs. We also changed copies of one rental record in nine ways. The verifier caught a missing cleaning record and an impossibly short wash. It accepted a false due date when the event and ledger agreed on it. **Agreement between records leaves a question open. Was the underlying agreement with the customer honored?**

> Reading guide. Sections 1, 2, 6 and 8 follow the people in the shop. Sections 3–5 and 7 describe the engineering. Sections 9–11 examine the evidence. Unless specified otherwise, times refer to the simulated shop clock in Japan.

## 1. Why study a shop with no sales attendant?

### The work that remains after a visitor leaves

A customer books and pays online for a visit. She enters at the agreed time, browses, tries on dresses and registers the garment she wants to take home. The ordinary rental lasts seven nights and eight days. She can bring it back or send it by courier. This is the intended service. Payments and door access in this study have no real-world effect.

A self-service floor still needs someone to check the returns shelf, match accessories, identify damage, wash garments and put them in the right place. An attendant might notice a pile of laundry or a worried person outside. A remote owner sees fragments, such as a product number on a terminal and a courier's revised arrival estimate.

One dress can carry obligations to two people. The current renter has the right to use it for the agreed period. The next visitor expects something in her size to try on. The first can dispatch it on time and the second can still be disappointed. A delayed parcel gives the shop no authority to change the first customer's contract.

### What could an agent contribute?

Arithmetic can find a shortage. A schedule can issue routine work orders. The interesting decisions appear when multiple assumptions fail together.

Early coverage might recover a late return. The cleaner then declines the shift. Meanwhile a backup dress has a questionable size label. Which reply should the owner wait for? Which checks can start in parallel? When should someone take over? The answer depends on time, available alternatives, the cost of checking, and customer preference.

The contribution we want from an agent is **choosing what to establish next and revising the plan when the answer arrives**. The current system limits the model to a set of permitted actions at each step. We introduced the disruptions deliberately. Handling these disruptions provides little evidence about discovering an unfamiliar problem unaided.

## 2. What is MissionOS?

### Keeping track of a job across several actors

MissionOS is software for coordinating observations, proposed actions, authority, execution, verification and changes of plan around a continuing objective. Here the objective is to let a visitor choose a suitable dress, borrow it, and eventually return it to usable stock for someone else.

Earlier MissionOS research followed robots after sending an instruction and used observations of the vehicle or destination to check progress. In a shop, people and business systems receive requests. Four responses matter. The request arrived. Someone accepted the work. Someone performed it. The shop checked the result. Staff may turn down the assignment, and a visitor may dislike the design. Respecting both decisions is part of the engineering problem. See sources 1 and 2.

<!--chart:loop-->
| Role | Responsibility in ATELIER |
|---|---|
| Observation | Record bookings, garments, deliveries and staff reports with their sources |
| AI judgment | Choose among relief staffing, an inspection, an alternative or referral |
| Human approval | Decide which request or offer may be made and to whom |
| Rules | Check authority, versions, holds, subject and deadline again before action |
| Execution | Staff inspect, terminals register a choice and the shop ledger confirms a loan |
| Verification | Match the result to the request and feed any discrepancy into the next decision |

*Figure 2. One turn of the control loop. Rules also restrict the initial choices. In the trials, software stood in for the owner, staff and customers.*

### A boundary that should survive a model change

DeepSeek received observed conditions, time constraints and permitted choices. The receiving code checked the shape of the response and the selected action. A sentence saying someone has taken a shift cannot populate a staff acceptance record.

The operator display builds staffing explanations from the recorded schedule. It states when approval and replies are still pending. For a shelf inspection before selection, the display uses store facts to avoid suggesting that a visitor has already chosen the garment. The model's selection and the explanation on the owner's screen are separate outputs.

### What the owner can delegate

In the trial console the owner can authorize offers of clean, available same-size alternatives within a session. A deadline extension needs separate approval. An automatic offer still requires a customer response, a fitting, registration and a final availability check.

In the recovery experiment below, a test procedure supplied the owner's approvals. Those events establish neither a human signature nor a test of the console's delegation switch. The proposed initial deployment leaves customer-facing messages with an owner who reviews and sends them.

## 3. Building the simulator and its digital twin

### Three views of one garment

Inside the simulated world, each garment has a location and condition. The test designer can put damage on a dress in transit. Letting a planner read that flag before inspection would defeat the purpose of asking for an inspection.

Instead, the shop produces records. These include booking and stock ledgers, staff confirmations, messages and work receipts. MissionOS reconstructs which bookings are at risk and which facts remain unknown. We call this revisable representation of the shop its **digital twin**. The data source in these experiments is a simulator.

<!--chart:layers-->
| Layer | What happens to one dress |
|---|---|
| Simulated world | D02 is damaged in transit. The test harness knows first |
| Shop observations | The courier revises the arrival estimate. An inspector later reports damage |
| Digital twin | Arrival estimate, receipt and failed inspection change the count in turn |
| Action and feedback | Ask the owner for authority to check another dress and wait for the report |

*Figure 3. The observation boundary. The test harness also sets conditions and checks simulator state directly. Those privileges do not belong to the model.*

### A clock that runs past closing time

Minute zero is 09:00 on day one. The next morning at nine is minute 1,440. At ten it is minute 1,500. The simulator advances arrivals, browsing, fitting, registration, lending, returns and preparation on this clock. A fitting temporarily takes the particular garment out of circulation.

| Profile | Scale and timing | Purpose |
|---|---|---|
| Ordinary multi-day operation | Seven nights and eight days by default | Observe pressure on supply the following week |
| Same-day test | 60-minute rental | Exercise the path back to the rack during business hours |
| Three business days | 18 dresses, eight visits a day for three days, 72-hour rentals, six days of clock time | Leave time for the final day's returns |
| Recovery scenario | Two simultaneous visits in the 18-dress shop, 72-hour loans | Combine staffing and garment failures |

*Table 1. The recovery test narrows the three-day profile to two bookings. It cannot demonstrate completion for all 24 visits.*

The speed control advances shop time. Provider latency, authorization expiry and the running time of a recording may follow other clocks. A few seconds of footage between replies tells us little about the time it takes to clean a garment.

### What the controls run

The ordinary shop clock advances many visits and garments. One visitor can have an open request while someone else arrives. Selecting a booking changes the view. It does not start a new experiment.

A separate recovery test displays staffing, damage, rechecks, reconsideration, and rental and return. Fixed responses make the sequence repeatable. Live mode waits for a provider in an environment where inference is explicitly enabled. The recording follows this second path.

A new run gets its own ID. The controller rejects a stale stop request aimed at another run and a second start while a worker is active. Stop first records the request to stop. If the service restarts during processing, the previous run is marked interrupted. A button press cannot establish that an external operation was canceled.

### Handling contradictions

Suppose a ledger places a dress on the rack. Then someone writes that it might have been left in a fitting room. The message is weak evidence of a loss and a good reason to question the old record. A projection used by the simulator excludes affected items until a check resolves the uncertainty. An unspecific shop-wide note can affect more than one item.

This conservative choice can increase the work pushed back to an owner. If the dashboard fails to say which fact went stale and how to refresh it, the owner simply sees a long list of apparent shortages.

## 4. Protecting a booking before the customer chooses

### A visit, a physical garment and a rental

C02 identifies a visit for a medium at ten. D11 identifies one physical garment. R0008 identifies one rental of that garment. Next week D11 can acquire another rental number.

If a real shop carries three copies of a style, the style number alone cannot place a hold on the damaged copy. A connector needs an identifier for each physical unit. A booking, on the other hand, must be able to arrive with an empty garment field. The shop can name an item to inspect without reserving it for that visitor.

### Counting stock and forecasts separately

For each time and size, start with open demand up to that time. Earlier visits count so that multiple groups cannot rely on the same dress. Split supply into four categories.

| Category | Admission condition | Use |
|---|---|---|
| Rack | Clean, free, current, no hold | Candidate now |
| Tracked return | Arrival plus preparation fits the window | Forecast only. Exclude while cover is pending |
| In preparation | Inspection or cleaning with an eligible ready time | Forecast only. Check completion later |
| Due date only | Expected return without tracking | Optimistic bound only |

*Table 2. Each physical unit can contribute once, subject to current records.*

Subtract rack stock, tracked arrivals and in-house preparation from demand, flooring the result at zero. Then subtract returns known only by their due dates, again flooring at zero. A zero first gap means projected coverage. If only the second gap is zero, the result is uncertain. A positive second gap is the minimum projected shortage.

<!--chart:capacity-->
| Two bookings | Rack | Tracked | In preparation | Due only | Result |
|---|---|---|---|---|---|
| Original plan | 1 | 1 | 0 | 0 | Covered |
| Delay, cover pending | 1 | 0 | 0 | 0 | One short |
| Suppose only a due date is known | 1 | 0 | 0 | 1 | Uncertain |
| Rack record also expires, no return to count | 0 | 0 | 0 | 0 | Two short |

*Figure 4. Change the quantities in the HTML calculator. The due-only row is illustrative. Inputs are already filtered for size, eligibility and readiness by the selected time.*

A customer browsing the rack still needs a dress. The product gateway continues to count someone marked as fitting until the corresponding reserved garment can be matched. Two terminals can report a fitting and the reservation of the garment in either order. Removing demand too soon could briefly create phantom capacity.

Two dresses for two people covers the minimum. If the first picks her favorite, the second may have only one option. A promise of choice requires additional measures such as the number of distinct designs available and refusals after a fitting.

## 5. Planning backward from tomorrow at ten

D02 was expected at 16:00 on the preceding day. At 15:00 the courier moves the estimate to 08:30 the following morning. That leaves 90 minutes. Why involve the owner?

The normal shift finishes at 18:00 on the preceding day. Receiving takes five minutes in the plan, inspection twelve, washing forty-five and restocking five. To finish those 67 minutes by 18:00, receiving would have to start by 16:53. The new estimate misses that window.

<!--chart:schedule-->
| Task | Duration | Latest start | Finish | Revised assignment |
|---|---|---|---|---|
| Receive | 5 min | 08:53 | 08:58 | Aoki |
| Inspect | 12 min | 08:58 | 09:10 | Aoki |
| Wash | 45 min | 09:10 | 09:55 | Suzuki |
| Restock | 5 min | 09:55 | 10:00 | Aoki |

*Figure 5. Latest feasible morning schedule. Arrival at 08:30 leaves 23 minutes before the latest start. These durations are assumptions.*

### What did the cleaner decline?

In the first proposal Aoki would receive, inspect and restock the garment. Yamamoto was asked to wash it early the next morning. She declined that extra shift. The record gives no reason. At that point there was no report of damage.

Permission to ask is the owner's decision. Availability is Yamamoto's decision. Aoki accepting three tasks leaves the fourth open. The planner removes the unavailable worker from the relevant choices and looks for suitable shifts and skills. DeepSeek chooses relief coverage again. The revised plan includes Suzuki. After approval, the forecast recovers only once both Aoki and Suzuki have agreed.

| Gateway checkpoint | Rack | Incoming | Two visits |
|---|---|---|---|
| Before update | 1 | 1 | Covered |
| Delay reported | 1 | 0 | One short |
| First request received | 1 | 0 | One short |
| Yamamoto declines | 1 | 0 | One short |
| Second request received | 1 | 0 | One short |
| Both accept | 1 | 1 | Projected coverage |

*Table 3. Six observations from the gateway in trial 3. Receipt alone never adds a dress. The next morning's inspection is still in the future.*

The simulated staff have skills, hours and individual replies. The refusal was a test condition. Prediction of absenteeism, actual attendance and competition for staff across shops remain outside the evidence.

## 6. The morning of the appointment

### How could the screen say two dresses were missing?

The gateway checkpoints in Table 3 captured decisions. The internal monitor also reevaluated the age of evidence as the shop clock advanced.

The rack check on D08 was made at 15:00. In this simulation it remains current for 60 minutes. At 16:01, 61 minutes have elapsed. The stock observation for D02 in transit has aged out too. Two people need a medium and zero dresses can be counted on current evidence. The alert says two short. There is no record of two physical losses.

At 08:30 the next day, D02 arrives and can count toward preparation. At 08:42 inspection finds damage. D02 goes into quarantine while D08 still has an old record. At 09:59 a fresh rack check brings D08 back into the count. What changed for D08 was the quality of the information available to the shop.

A more helpful alert would say “One damaged, one awaiting confirmation.” The owner could ask for a rack check immediately. A bare shortage count might trigger unnecessary purchasing or calls to a courier. The scenario scheduled these stock refreshes. The model cannot take credit for initiating all of them.

### The second visitor's 32 minutes

<!--chart:story-->
| Shop time | Event | What the shop can say |
|---|---|---|
| Day before · 15:00 | Delivery shifts from 16:00 to 08:30 tomorrow | D08 alone leaves one short. Seek cover |
| Day before · 16:01 | Stock confirmations expire | No current support for counting either dress. Check again |
| Visit day · 08:30 | D02 received | Inspection pending |
| 08:42 | Damage on D02 | Withdraw it even though a cleaner is available |
| 09:59 | Rack checked | D08 usable. Two visits, one dress |
| 10:00 | Both arrive. First visitor enters | The second waits outside. Neither has picked a dress |
| 10:08 | First visitor tries D08 | The second needs another option |
| 10:10 | Check D11's questionable label and condition | Do not offer it yet |
| 10:20 | D11 passes. Staff reports are checked and an offer is made | Owner has approved the offer. Await customer response |
| 10:25 | Second visitor agrees to try D11 | Preference known. Entry and rental still pending |
| 10:32 | First rental completes. Second visitor enters | Entry took 32 minutes |
| 10:40 | Second visitor tries D11 | Temporarily held for fitting |
| 10:57 | Fitting ends and D11 is registered | Await ledger confirmation |
| 11:03 | R0008 recorded | The shop can confirm the rental |
| 72 hours later · 11:03 | Return reported and received separately | Preparation remains |
| 12:05 | D11 inspected, washed and restocked | D11 eligible again. D02 still held |

*Figure 6. Trial 3 on the shop clock, December 14–18. Step through the record in the HTML edition. Events in the same minute still have an order.*

Twenty minutes elapsed before the offer, five more before consent and seven more before entry. The first customer was trying on and registering D08 during that interval. She finished the rental at 10:32, the same minute the second entered.

We cannot attribute all 32 minutes to damage or inference. Work on the dresses overlapped with the first visit. Measuring the additional delay requires a comparison under the same entry constraints with no garment problem.

### Why check D11 twice?

The backup had a size-label discrepancy. The scenario initiated a shop inspection at 10:10. At 10:20 the garment qualified for the rack again.

This run also required an attributable staff report before recommending a relabeled garment. Separate requests through the gateway produced two findings. D02 was still damaged. D11 passed. DeepSeek then selected an offer of D11 for fitting. It was a different design from the same shop.

One check restored eligibility in the shop. The other supplied the evidence required for the offer. The checks do not establish independently witnessed physical inspections. A future deployment should define when a sufficiently well documented inspection can be reused to reduce staff workload.

## 7. Connecting MissionOS to a store

### The scope of the gateway

Stores differ in how they identify stock and organize their databases. Adapters translate local records into observations, requests and results under the shop_connector.v1 contract. A gateway handles one shop. Distinct roles submit bookings, publish stock, propose work, authorize it and report results. See sources 7–10.

| Direction | Message | Check |
|---|---|---|
| Shop to MissionOS | Observation of a visit, item or shipment | Shop, source, subject, time and revision |
| MissionOS to shop | Approved work request with ID, target and expiry | Authority and evidence still valid at collection |
| Shop to MissionOS | Acknowledgment identifying a received request | Delivery only. No stock change |
| Shop to MissionOS | Result with checker, time and finding | Match request and garment. Evaluate booking and item hold separately |

*Table 4. Three message families, shown in four rows because acknowledgment and the substantive result are distinct events.*

The scope `size_shelf` allows inspection of a physical unit matching a visit size while the booking's item field is empty. The scope `booking_item` requires the item to match the booking. The first operation never allocates the item.

### What the shop transmits

This illustrative fragment of a garment observation uses a synthetic identifier. It omits authentication and other mandatory fields.

```json
{
  "facts": {"availability": "rented"},
  "capacity": {
    "kind": "garment", "size": "M", "condition": "unchecked",
    "shipment": {"tracking_id": "parcel-example", "eta": "2026-12-15T08:30:00+09:00"},
    "preparation_minutes": 67, "staffing": "pending"
  }
}
```

The shop sends the underlying facts. The gateway computes the shortage. Arrival plus preparation gives 09:37, apparently early enough for ten. Coverage is pending, however, so the item is excluded until the shop publishes a fresh observation confirming staff availability.

The connector also supplies an expiry. For this part of the exercise it allowed two hours from issue. The simulator's 60-minute stock check uses the virtual clock and a different policy. A live integration needs a freshness policy for each source.

### Following one request

1. The store submits observations at `POST /v1/observations`. A retry retains the event ID and content. A new observation gets a new ID and revision.
2. The planner records a proposal at `POST /v1/proposals` with the subject, expiry and both booking and item revisions. Approval at `POST /v1/proposals/{id}/approve` produces a request ID.
3. The staff client collects work at `POST /v1/work/pull`. If the connection drops, a saved pull ID lets the client reconcile the earlier response instead of initiating a second job.
4. The client submits separate acknowledgment and inspection events at `POST /v1/work/results`. A result can be matched even if it arrives before the acknowledgment.
5. The owner reads the booking at `GET /v1/bookings/{id}` and the item hold at `GET /v1/items/{id}`, specifying the relevant cycle. A visit and a physical item can now have different outcomes.

The inventory exchange exercises the product's HTTP boundary. Shift negotiation, customer choice, the loan ledger and return processing still include operations inside the simulator. A live point of sale, courier terminal and workforce system were outside the trial.

### A late report of damage still matters

Suppose a booking changes after a request goes out. A staff member then reports damage. Acting on the old booking may no longer be authorized, yet the next customer still needs protection.

An attributable finding of damage or a missing item can place a hold on the physical unit even after a deadline or booking revision changes. A late all-clear cannot release that hold. Release requires a fresh request issued after the hold, referencing the current hold, with a verified positive result, valid revisions, deadline and item generation.

This asymmetry avoids deciding solely by whichever staff device shows the latest timestamp. Even after release the shop ledger must arbitrate concurrent allocations. Another terminal could be registering the last available copy between the check and the write.

### Bounding repeated checks

Paired checks retain a parent ID. The original and the alternative get separate child proposals. Expiry is the earliest of the original deadline, visit cutoff and five minutes after creation. Once both findings have been checked, one child refers to its partner so the planner can make a single follow-up decision. It cannot recursively issue the same pair without limit.

If a model attempt starts and no decision is recorded, the owner can take over. A delayed reply cannot overwrite that takeover. A single unresolved case need not suspend the entire shop.

![Owner approves showing D11 and the display explicitly awaits the customer's reply.](assets/decision.png)

*Figure 7. A fixed-response interface check with 28 entries visible in the counter. Read upward from the bottom for the finding, reconsideration, offer and approval. The latest entry still awaits customer consent.*

## 8. Customer questions and reviews

### One message can require two different sources

“Do I have to clean it before returning it, and when is mine due?” The shop guide can answer the first question. The second requires a particular contract. Quoting the standard seven-night period would mislead a visitor on the 72-hour trial contract.

In ATELIER, a simulated customer generates a question from her own experience. MissionOS replies in a booking-specific thread. In model-driven mode the call that creates the question is separate from the call selecting evidence for a reply. The same engine can play different roles. This provides no independent certification of accuracy.

### Retrieval from store documents

Retrieval-augmented generation, or RAG, retrieves relevant passages before preparing an answer. The shop can provide versioned material. SQLite stores titles, sections, text and search terms alongside a built-in service guide.

The Japanese search routine normalizes text and compares overlapping pairs of characters. Pairs found in fewer sections get more weight. Exact matches to registered terms add points. At most three sections are returned. This is a small, inspectable lexical index without vector embeddings.

In an offline check for this article, the question about cleaning before return ranked the cleaning section first. A question about courier returns retrieved the returns section. A question about late fees retrieved the charges section. Crucially, that section says the amount requires staff confirmation. **Finding the right document does not establish a price.**

### Reading a particular order

The service separates booking-specific parts of a question from policy retrieval. It selects relevant fields from the customer's record and combines those facts with cited passages. It tracks the facts and revisions behind a reply. If a clause is no longer available after a guide update, the answer asks for a staff check.

| Evidence available | Supported statement | Still unresolved |
|---|---|---|
| Owner authorizes an offer | Another dress can be proposed | Consent and rental |
| Loan R0008 recorded | D11 is on loan and due December 18 at 11:03 | Receipt of a return |
| Dispatch reported alone | The dispatch report arrived | Store receipt or new availability |
| Store receives the dress | The return was received | Cleaning |
| Restocking checks agree | The dress can be considered again | Individual fit |

*Table 5. The dispatch-only row illustrates a courier return. D11 came back in person, with two events in one minute.*

A reply does not automatically close the thread. The customer role may report resolution, wait for a change or ask a follow-up. A thread awaiting receipt can be updated when the evidence changes. Ambiguity can prompt clarification or a referral. This experiment sent no messages to actual customers.

### Letting the reviewer see the visit

The simulator samples inquiries and reviews by visit, day and role. It assembles wait time, initial preference, actual garment, outcome and inquiry history. In the AI path the simulated customer drafts a star rating and comment. A separate call checks the draft against that experience. If unsupported, one revision is allowed. A second failure withholds the review.

![C08 asks for the booked arrival time.](assets/question.png)
![C12's fixed-response review shown alongside the recorded visit.](assets/review.png)

*Figure 8. Two older interface captures. C08 asks about arrival time using DeepSeek. C12 has a fixed-response rating and visit record. Neither is a review of the second visitor in the recovery run.*

In an earlier test starting November 26, 18 of 24 bookings resulted in rentals, one expired and five remained unresolved when a pre-call budget check stopped the run at 12:52 on day three. There were 17 replies and eight simulated reviews. One two-star, three three-star and four four-star reviews gave a mean of 27/8 or 3.375. Store replies then used templates based on records. These data cannot measure the later retrieval system or real customer satisfaction.

The December recovery run checked that the answer for one booking changed between the loan and return. It provides no star rating from the second visitor.

## 9. Comparing three trials with a live model

### Conditions and endpoint

We distinguish the wording of advice, the action selected and the completed business outcome. The scenario used seed 7, a revised delivery estimate, Yamamoto's refusal, damage to D02 and a label check for D11. Two visitors wanted a medium at 10:00 with a cutoff of 11:10. The simulated customer was configured to accept.

The stored model name is `deepseek-flash`. The owner, staff and customers were simulated. The first two trials made a further check optional. The third required it. A direct offer below still follows the shop's internal check on the backup garment.

<!--chart:results-->
| Trial | Extra check | Decision sequence | Calls | Last supported outcome |
|---|---|---|---|---|
| 1 | Optional | Cover → replan → check → refer | 4 | Referred after findings. No rental endpoint |
| 2 | Optional | Cover → replan → offer | 3 | D11 rented, returned and restocked |
| 3 | Required | Cover → replan → check → offer | 4 | Offered after both reports. Return and restocking verified |

*Figure 9. The saved estimate for these eleven calls is JPY 1.4283. It excludes hosting, production of the film and other trials.*

In trial 1 the model referred the matter to the owner. It expressed uncertainty about fit and allocation even after inspection. The test stopped there. Referral was permitted, but there is no evidence of what an owner would have done next. Did the instructions distinguish the evidence needed to invite someone to try a dress from the evidence needed to guarantee a rental?

Trial 2 reached the same rental endpoint as trial 3 through a shorter route. Trial 3 made the additional check an explicit condition. Leaving an important check to a model's degree of caution can produce different decisions under the same policy. We demonstrated one path that requires a check and passes its result into a new decision.

### What are the 31 entries in the film?

The recording has 13 staffing updates, six damage-related entries, six recheck entries, four reconsideration entries and two entries covering rental and return. A “considering” update and an owner's approval each occupy an entry. Separate views of ordinary shop operations appear at the beginning and end. The 31 entries and the eleven model calls across three trials count different things.

The recording's progress display starts around 12:03. Figure 6 uses shop time. The sequences correspond, but the edited record alone cannot establish a shared execution ID with one particular trial. We use the film to explain the sequence and the saved trials to measure it.

### Avoiding an automatic second charge

The worker used for staffing and customer interactions stores the invocation key and input before attaching a response. A repeated request with the same key and input can reuse a completed result. A different input or an unresolved previous attempt stops automatic reuse and resubmission.

This path uses a JPY 500 experimental allowance with a check before sending. A positive balance can be too small to reserve the next request. This explains how an experiment like the November run can stop before spending the nominal limit. The allowance does not cover all hosting costs.

### A fixed procedure could complete the same loans

A fixed-response replay with a different calendar date also completed both rentals when given the sequence of seeking cover twice, checking both garments and offering D11. Repeating a known script many times would leave little room to demonstrate a benefit from AI.

A stronger comparison would vary the decision required. What if all backup staff decline, the other dress lacks cleaning evidence, or the visitor prefers a later appointment to another design? Give both policies the same observations and actions. Identify cases in which no permitted action can meet the deadline. Compare rentals, unsupported promises, redundant checks, waiting times and minutes of owner attention.

## 10. What did the verifier establish?

### Following nine records

A separate program reread the saved shop reports. It followed predecessor IDs from the loan back through registration, fitting and entry. It then used the rental ID to follow the return. The entry has no garment yet. From the fitting onward it checks the identity of the garment.

| Record | Simulated source | Shop time | ID |
|---|---|---|---|
| Entered | Entry device | Dec 15, 10:32 | E0101 |
| Fitting completed | Customer | 10:57 | E0106 |
| Garment registered | Terminal | 10:57 | E0107 |
| Loan | Rental ledger | 11:03 | E0114 |
| Return reported | Customer | Dec 18, 11:03 | E0123 |
| Received | Receiving desk | 11:03 | E0127 |
| Inspection passed | Inspector | 11:15 | E0128 |
| Cleaning complete | Cleaner | 12:00 | E0131 |
| Restocked | Stockroom | 12:05 | E0132 |

*Table 6. Trial 3, visit C02, garment D11, loan R0008. Distinct events retain their order even when the clock shows the same minute.*

Receipt to restocking took 62 minutes. Inspection took twelve, washing forty-five and restocking five. Figure 5 also reserves five minutes for receiving. Here the clock starts after receipt, explaining the difference. These values test timing assumptions in the simulation.

### Deliberately changing copies of the record

We began each check with a fresh copy of trial 3 and used the same verifier for all nine changes.

| Change | Verdict | Reason |
|---|---|---|
| Remove wash completion | Rejected | Missing stage |
| Attribute washing to the customer | Rejected | Wrong source |
| Change the washed garment to D08 | Rejected | Wrong garment |
| Shorten the wash to 44 minutes in both records | Rejected | Below the minimum |
| Shift ledger restocking by one minute | Rejected | Ledger disagreement |
| Reuse the inspection ID for washing | Rejected | Duplicate ID |
| Refer to the first visitor's registration | Rejected | Wrong binding |
| Change only the displayed wash time to 00:00 | Accepted | Underlying minute unchanged |
| Make both due dates one minute after checkout | Accepted | Values agree. Contract duration is not recomputed |

*Table 7. Selected changes to local copies. The results do not estimate a general fault detection rate.*

The last two cases suggest different remedies. Render displayed time from the canonical minute. For a fixed 72-hour contract, compare the due time with the loan time plus 4,320 minutes. A live system also needs the contract in force at checkout and authority for extensions or holiday exceptions. We did not implement this additional check here.

The simulator generates the records attributed to different actors. Independent replay of the records can test consistency. It cannot prove that a person washed the dress.

## 11. What to measure before a store deployment

### An order of integration

Start with read-only visits and individual stock units. While the store runs on its existing ledger, compare MissionOS alerts with the owner's actual decisions. Did the owner already know? Was a risk identified earlier? Did missing information become a misleading stockout alert? This stage requires no customer messages.

Then connect a small number of staff inspections. Test the physical identifier, assignment, expiry, acknowledgment, result and recovery after lost connectivity. Check whether the same worker is contacted again after declining. Check whether conflicting findings leave the right hold and reach the owner.

Finally, evaluate the delivery of owner-approved messages and the shop's atomic commitment of a rental separately. The payment provider handles charges and refunds. The lock system controls entry. The store ledger commits the contract. Each system needs a way to report the result. This study provides no authorization or operational evidence for running a live store autonomously.

### Measures on both sides of the counter

| Perspective | Measure | Guard against |
|---|---|---|
| Visitor | Arrival to entry, fitting and loan. Designs available | Dropping walkaways or ignoring long waits |
| Staff | Checks, travel, assignments and off-duty calls | Moving work onto people in the back room |
| Owner | Decisions, active handling time and missed deadlines | Counting idle screen time as work |
| Shop | Double lending, offers on holds, false promises, stale alerts | Hiding failures behind total loans |
| Operations | Cost, latency and unresolved cases after a stop | Discarding interrupted runs |

*Table 8. Proposed measures. Labor savings and the number of stores one owner can supervise remain unmeasured.*

## 12. Conclusion

What could we have told the second visitor? At 10:20 the shop knew another medium could be offered. At 10:25 it knew she wanted to try it. Without a reliable estimate of when the first visitor would finish, the shop could not promise seven more minutes. Only the entry record made that interval certain.

A delayed return calls for a staffing change. A refusal changes the staffing options. An inspection changes which dress is useful. Throughout, the shop's ability to make a promise changes too. An owner and a customer both need to know what is known, whose reply is outstanding and what will be checked next.

Our next question is what estimate the shop could responsibly give while the second visitor is still outside. The 32 minutes between two successful rentals deserve to be an outcome in their own right.

## Appendix A. Verification and scope

The records cover the development version through December 14, 2026. The inspected checkout was based on `f64c3b0` with uncommitted changes. That revision alone cannot reproduce the original environment. The [evidence manifest](evidence.json) gives run IDs, conditions, stage times, aggregates and SHA-256 hashes for reviewed sources and records. Credentials, raw model replies and private databases are excluded. Hashes can identify originals available to their holders.

With the shop source and the saved report for a specific run, the rental verifier can be invoked as follows. Pair each rental number with a run ID because a repeated scenario can reuse the same number.

```sh
python -m scripts.verify_shop_rental store.json R0007
python -m scripts.verify_shop_rental store.json R0008
```

Trial 1 stopped at referral without a final rental report. Two rentals were checked for each of trials 2 and 3. Article preparation used stored records and offline checks without further provider calls.

We compared Figure 4 with the shop calculation over 5,120 combinations. Current visits ranged from one to four, earlier visits from zero to three, rack stock from zero to four and each other category from zero to three. The [input and outcome grid](capacity-checks.json) assumes matching sizes and eligible times. It cannot establish input quality.

## Appendix B. Sources and experimental records

Public materials have links. The remaining implementation documents and trial records are private. Names identify the components examined.

1. Astropome AI, [MissionOS control layer](https://astropomeai.com/research/missionos-control-layer/). Roles and verification.
2. Astropome AI, [Japanese research article](https://astropomeai.com/research/missionos-control-layer-ja/).
3. AstroPomeAI, [How Do You Run a Self-Service Dress Rental Shop?](https://medium.com/@astropomeai/how-do-you-run-a-self-service-dress-rental-shop-244cbf9f15a1) and [Japanese article](https://note.com/astropomeai/n/ne5bf4b57cdd4).
4. Recorded demonstrations in [English](https://youtu.be/FZyvzvwPGxo) and [Japanese](https://youtu.be/RSF6oH5PhmA).
5. `self-service-dress-rental.md`. Visits, loans and initial deployment authority.
6. `dress_shop_three_day.py` and `shop_calendar.py`. Time and workload.
7. `store-api.md` and `shop_connector.v1.openapi.json`. HTTP contract.
8. `gateway_store.py`. Requests, approvals, replay, holds and rechecks.
9. `capacity.py` and `shop_capacity.py`. Eligible supply and cumulative demand.
10. `connected.py` and `run_shop_recovery_trial.py`. Gateway scenario and fault injection.
11. `shop_documents.py` and `dress_shop_preparation_demo.py`. Expiry, checks and alerts.
12. `shop_preparation.py` and `shop_preparation_response.py`. Planning and staff replies.
13. `planner.py` and `shop_advice.py`. Decisions and operator wording.
14. `dress_shop_guide.py`, `dress_shop_library.py` and `service-guide.html`. Search and citations.
15. `dress_shop_customer_ai.py` and `missionos_support.py`. Conversations and order status.
16. `customer_inquiry.py`, `feedback_schedule.py` and `dress_shop_feedback.py`. Customer simulation.
17. November 26, 2026 service trial summary. Incomplete three-day run and review distribution.
18. December 14, 2026 `checks.json` and individual `trial.json` files. Decisions, model calls and estimates.
19. Corresponding `store.json` and `verify_shop_rental.py`. Stage times, ledger and record changes.
20. Film `events.json` and edit notes. A separately dated fixed-response replay served as a supporting check.

## Appendix C. Figures, AI use and licensing

Figures 1, 7 and 8 are saved ATELIER interface captures. Figures 2 and 3 illustrate the design. Figure 4 implements the calculation, Figure 5 shows the proposed schedule and Figures 6 and 9 use recorded events. Interactive inputs remain local and never start an AI call.

DeepSeek selected actions. Fixed responses and model-generated customer speech and reviews are distinct paths. The demonstration uses Grok narration. OpenAI Codex assisted with writing, bilingual editing, calculations and layout checks.

**Use of this material.** © 2026 Astropome AI. This article grants no additional rights of reuse. Referenced articles, screenshots, video, audio, software and underlying records retain their respective terms. Product names and marks identify the systems used.
