# Token 产出重算 — 按真实算力（Real-Throughput Recalculation）

Compiled 2026-12-12, per Joey's direction: 「按真实算力重新算 token」.
Status: **提案 (proposal)** — numbers are NOT adopted into game code or the §5.2 table yet.
Local only, not pushed.

---

## 0. Method — one basis, one divisor

**Reference basis (primary): MLPerf® Inference, Llama 2 70B, Offline scenario, Closed division** —
total system output tokens/sec at full batch. This is the only mainstream benchmark that
covers the top of the line (8× RTX PRO 6000 SE servers, GB300 NVL72 racks) with audited,
same-model numbers. Where a tier has no MLPerf number (Lv1–Lv3), the closest published
serving measurement is used and the model-basis exception is flagged in the open; where
even that doesn't exist, an estimate is derived from a published sibling and labeled 估算.

**Scaling: game tokens/s = real tokens/s ÷ 2,000** (one uniform linear divisor for every
tier, home and institutional alike).

Why ÷2,000: it is the divisor that keeps the two hard MLPerf anchors in the game's
existing economy band — Lv4 lands at 15.0 (above the Lab, below CERN, near its draft 25)
and Lv5 at 568 (about 2× its draft 280, still a 3-digit number next to the 1,000-token
Time Machine). ÷4,000 would push Lv4 (7.5) down to the Lab's level and flatten the top;
÷1,000 would put Lv5 at 1,136 and make the Time Machine cost (1,000) a sub-second
purchase from Lv5 alone. The cost of honesty is at the bottom of the curve (see §4):
real hardware spans ~5 orders of magnitude (8 → 1,136,100 tok/s), and no linear divisor
can keep both ends playable — the flags below are the consequence, not an error.

---

## 1. Home tiers — real anchors

### Lv1 Everyday Laptop — real ≈ **8 tok/s** (published, single-stream)
- Qwen2.5-7B Q4_K_M generation on Intel Iris Xe (EliteBook 840 G9, i5-1245U, 80 EU,
  Ollama/Vulkan): **6.6 tok/s** generation. Big Iron, "Old Business Laptop iGPUs for
  Local LLMs" (measured, median of 3 runs) — https://www.bigiron.cc/guides/old-business-laptop-igpus-for-local-llms-iris-xe-and-vega-via-vulkan
- Llama 2 7B Q4_0 llama-bench generation on 11th-gen Iris Xe: **10 tok/s**
  (llama.cpp community results compiled by Hearthscale) — https://hearthscale.com/blog/local-ai-intel-gpu
- The game's i7-1360P has the 96-EU Iris Xe + LPDDR5, slightly stronger than both test
  machines; **8 tok/s** is the conservative central value (range 6.6–10).
- ⚠️ Basis exception: this is single-user, single-stream decode. An iGPU laptop has no
  meaningful batched-serving mode, so no MLPerf-style aggregate exists. This makes Lv1
  look *relatively* worse than the batched tiers — that gap is real (it's why people buy
  GPUs), but the comparison is not apples-to-apples and is flagged as such.

### Lv2 Gaming Rig (1× RTX 5090) — real ≈ **1,361 tok/s** (published, batched; different model)
- Qwen3.8-27B NVFP4, TensorRT-LLM, 32 concurrent requests, aggregate decode:
  **1,361 tok/s** (ComputingForGeeks, 2026-10-13; compiled in GPUwerk's RTX 5090
  benchmark roundup) — https://gpuwerk.com/blog/rtx-5090-llm-benchmarks/
- ⚠️ Basis exception: 27B model, not Llama 2 70B — a 70B FP4 checkpoint (~35–40 GB of
  weights) does not fit in the 5090's 32 GB, so no same-model MLPerf-style number can
  exist for this card. Cross-checks: llama.cpp batched dense-27B on 2× 5090 totals
  595 tok/s (~300/card, less-optimized engine) — https://gruency.com/research/local-ai-two-rtx-5090 ;
  TOPS-ratio derivation from the PRO 6000's per-card MLPerf (3,738.5 × 3,352/4,000)
  gives 3,133 tok/s as an upper bound that ignores the VRAM wall. 1,361 (a real
  measured serving number) is used, not the derivation.

### Lv3 Workstation (1× RTX PRO 5000 Blackwell 72GB) — real ≈ **1,930 tok/s** （估算 / ESTIMATED)
- No published batched/MLPerf throughput for this card was found. Derivation:
  RTX PRO 6000 Blackwell per-card MLPerf Llama 2 70B Offline = 29,908 ÷ 8 = 3,738.5 tok/s
  (see Lv4). Scale by NVIDIA's official AI TOPS (FP4, sparsity): PRO 5000 = **2,064 TOPS**
  (NVIDIA product page — https://www.nvidia.com/en-us/products/workstations/professional-desktop-gpus/rtx-pro-5000/),
  PRO 6000 = **4,000 TOPS** (NVIDIA spec, via vendor compilations —
  https://overgpu.com/compare/rtx-5090-vs-rtx-pro-6000).
  3,738.5 × (2,064 / 4,000) = **1,929 ≈ 1,930 tok/s**.
- Sanity checks: (a) memory-bandwidth ratio (1,344 / 1,792 GB/s) would give ~3,140 —
  TOPS is the binding constraint for FP4 batch decode, so the TOPS figure is the
  conservative pick; (b) published single-stream 70B Q4 medians: PRO 5000 = 23.7 tok/s
  (SpecPicks compilation of DatabaseMart/ComputingForGeeks runs —
  https://specpicks.com/benchmarks/nvidia-rtx-pro-5000-blackwell) vs PRO 6000's
  ~39–44 tok/s bandwidth-capped single-stream — ratio ≈ 0.55, close to the TOPS
  ratio 0.516. The estimate is consistent with both cross-checks.
- Note the 72GB variant shares the 48GB card's compute (2,064 TOPS, same bandwidth);
  its extra VRAM buys model *size*, not throughput — the game should not claim otherwise.

### Lv4 Self-Hosted Home Server (8× RTX PRO 6000 Blackwell Server Edition) — real = **29,908 tok/s** (published, exact config)
- MLPerf Inference v6.0, Closed, Llama 2 70B (99% target), Offline: HPE ProLiant
  Compute DL380a Gen12 with **8× RTX PRO 6000 Blackwell Server Edition = 29,908.4 tok/s**
  (entry 6.0-0047, MLCommons-verified). Via Eurokommerz's MLPerf compilation —
  https://eurokommerz.at/blog/nvidia-rtx-pro-6000-real-benchmarks/
- v6.1 confirms the class: five vendors' 8-card systems scored 29,284.8–30,034.2 tok/s
  on Llama 2 70B Offline — https://eurokommerz.at/blog/mlperf-inference-v6-1-pcie-gpu-servers/
- This is a direct measurement of the game's exact Lv4 BOM (8 cards; the MLPerf hosts
  differ in CPU/RAM but the GPUs — the throughput bottleneck — are identical).

### Lv5 GB300 NVL72 — real = **1,136,100 tok/s** (published, exact config, same model as Lv4)
- MLPerf Inference v6.1, Closed, Llama 2 70B (99.9% target), Offline: CoreWeave
  GB300 NVL72 (72× GB300) = **1,136,100 tok/s**. NVIDIA MLPerf hub —
  https://developer.nvidia.com/ai-hardware-benchmarks ; also CoreWeave's v6.1 release —
  https://www.plushcap.com/content/coreweave/blog/coreweave-coreweave-leads-cloud-providers-in-mlperf-inference-v61-performance-with-nvidia-blackwell-ultra
- Cross-check with the previously verified anchor: DeepSeek-R1 (v6.0) = 673,936 tok/s
  offline / 575,580 server. Same rack, different model → 1.69× spread. Model choice
  moves the "real" number by ~±70%; the game picks Llama 2 70B because Lv4 is measured
  on it. (On the DeepSeek-R1 anchor, Lv5 would be 673,936 ÷ 2,000 = 337 game/s.)

---

## 2. Institutional facilities — explicit assumed configurations

⚠️ Both configurations below are **assumptions chosen for this proposal** (Joey can
change them; the per-unit real rates are given so any change is a one-line rescale).
Institutional rates **stack on top of** the current home machine's rate (already decided);
the home line itself never stacks (current machine only).

### AI Research Lab (draft +10/s, cost 30) — assumed: **4× RTX PRO 6000 Blackwell Server Edition** (one 4-GPU server node — a typical shared lab box, deliberately half of Lv4's home server: you borrow time on it, you don't own it)
- Real (derived from the Lv4 measurement): 4 × 3,738.5 = **14,954 tok/s**.
- Game: 14,954 ÷ 2,000 = **7.5/s** (draft was 10 — same ballpark, now with a basis).

### AI Factory (CERN) (draft +300/s, cost 100) — assumed: **10× GB300 NVL72 racks** (a modest multi-rack AI factory hall; per-rack real rate 1,136,100 tok/s, so each additional assumed rack = +568 game/s)
- Real: 10 × 1,136,100 = **11,361,000 tok/s**.
- Game: 11,361,000 ÷ 2,000 = **5,680/s** (draft was 300 — the draft massively
  under-rated a factory; under the same honest scale a factory is ~10× the best home
  machine, which is the correct relationship: Lv5 is *one* rack, CERN is *many*).
- Consequence to flag: at 5,680/s the Time Machine's draft cost (1,000) and draft
  rate (+2,000/s) are both inside CERN's noise. The Time Machine is an ending trigger,
  not an economy tier — but its cost/rate cannot survive contact with the rescaled
  factory and must be re-thought in the release rebalance (flag only; not redesigned here).

---

## 3. Comparison table — draft vs VRAM formula vs real-throughput proposal

| Tier | Real tok/s (basis) | Old draft | VRAM formula (§5.2.1) | **New proposal (÷2,000)** |
|---|---|---|---|---|
| Lv1 Everyday Laptop | 8 (published, single-stream 7B) | 0.17 | 0.17 | **0.004** |
| Lv2 Gaming Rig (RTX 5090) | 1,361 (published, batched 27B) | 1 | 1.00 | **0.68** |
| Lv3 Workstation (RTX PRO 5000) | ~1,930 （估算， TOPS-scaled from MLPerf) | 4 | 2.25 | **0.97** |
| Lv4 Home Server (8× PRO 6000 SE) | 29,908 (MLPerf, exact config) | 25 | 24.00 | **15.0** |
| Lv5 GB300 NVL72 | 1,136,100 (MLPerf, exact config) | 280 | 648.00 | **568** |
| AI Research Lab (assumed 4× PRO 6000 SE) | 14,954 (derived from MLPerf) | 10 | — | **7.5** |
| AI Factory / CERN (assumed 10× GB300) | 11,361,000 (MLPerf × 10 racks) | 300 | — | **5,680** |

Reading the table: the draft curve and the VRAM formula both *compressed* reality —
they understated the top (a real GB300 rack out-produces a real 8×PRO 6000 server
38×, not 11×) and wildly overstated the bottom (a real Iris Xe laptop produces
~1/170th of a single RTX 5090 serving stack, not 1/6th). The proposal keeps the
true ratios; §4 prices that honesty.

Interaction note: total income in the new proposal = current home tier rate +
Lab 7.5 (if bought) + CERN 5,680 (if bought). Because CERN dwarfs everything,
buying CERN remains the point of no return it always was narratively — but now
by a factor of ~10× over Lv5 instead of ~1.07×.

---

## 4. Pacing sanity check (TEST mode, idle only, no clicks, draft costs)

Home line, cost of next tier ÷ current tier's new rate:

| Step | Cost | At new rate | Verdict |
|---|---|---|---|
| Lv1 → Lv2 | 8 | 8 ÷ 0.004 = **2,000 s ≈ 33 min** | 🔴 **Absurd idle-only.** In practice the opening is click-driven (8 clicks = done), but pure idle/offline play breaks: the 8-hour offline cap at Lv1 would grant 0.004 × 28,800 = **115 tokens** — offline earnings would skip two tiers while online idle takes half an hour to earn 8. The Lv1 rate is the single hardest number in this proposal. |
| Lv2 → Lv3 | 25 | 25 ÷ 0.68 = **37 s** | 🟢 Fine for test mode. |
| Lv3 → Lv4 | 60 | 60 ÷ 0.97 = **62 s** | 🟢 Fine. Note Lv3 ≈ Lv2 in rate (0.97 vs 0.68) — real hardware says a PRO 5000 workstation is only ~1.4× a 5090 rig at serving; the *feel* of this upgrade will be weak even though the spec jump looks big. |
| Lv4 → Lv5 | 180 | 180 ÷ 15.0 = **12 s** | 🟡 **Borderline instant** for the top home tier — acceptable in test mode (fast verification), would feel unearned in release. |
| (context) Lv5 → Time Machine | 1,000 | 1,000 ÷ 568 = **1.8 s** (Lv5 alone; ~0.16 s with CERN owned) | 🔴 Instant — but the Time Machine is the ending trigger and its cost belongs to the release rebalance; flagged, not fixed. |

Release-mode costs will be rebalanced later (per the dual-pacing decision), so no
costs are redesigned here — these flags are the input to that rebalance.

---

## 5. Open questions for Joey

1. **Lv1's 0.004/s** — accept the real number (opening becomes purely click-driven and
   offline earnings need a separate rule), or grant the laptop a "gameplay floor"
   (e.g., min 0.05/s) and label it a deliberate fudge? Every other tier can stay honest.
2. **Linear vs compressed scale** — if the 5-orders-of-magnitude spread is itself the
   problem, a power-law fit anchored at both ends (game = 0.17 × (real/8)^0.624)
   reproduces almost exactly the *draft* curve (0.17 / 4.2 / 5.2 / 29 / 280; Lab 19,
   CERN 1,174) while keeping the real *ordering and log-ratios*. Worth knowing:
   the original draft numbers were, accidentally, a decent log-scale map of reality.
   Pick: strict linear ÷2,000 (this proposal) or the log fit (playable everywhere,
   ratios compressed)?
3. **CERN rack count** — 10 racks assumed. 4 racks → 2,272/s; 20 racks → 11,361/s.
   The right number is a fiction decision (how big is "CERN" in this story?), not a
   research question.
4. **Reference model** — Llama 2 70B chosen for cross-tier consistency. DeepSeek-R1
   would lower Lv5 to 337/s and has no PRO 6000-system number at all; gpt-oss-120B
   would raise Lv5 to ~599/s (1,197,710 ÷ 2,000) and lower Lv4 to 7.6/s
   (15,190 ÷ 2,000, MLPerf v6.0 8-card gpt-oss). Any single model is defensible;
   mixing models per tier is not.
5. **Lv2's model exception** — the 5090 anchor is a 27B serving number because 70B
   doesn't fit 32 GB. Alternative: present Lv2's spec box with the model it can
   actually run (27–32B class) as an in-fiction feature ("your rig runs the 27B;
   the workstation is the first machine that holds the 70B") — turns a measurement
   compromise into a design beat.

---

## Sources (all retrieved 2026-12-12)

- MLPerf v6.0/v6.1, 8× RTX PRO 6000 SE, Llama 2 70B: Eurokommerz compilations of
  MLCommons results — https://eurokommerz.at/blog/nvidia-rtx-pro-6000-real-benchmarks/
  and https://eurokommerz.at/blog/mlperf-inference-v6-1-pcie-gpu-servers/
- GB300 NVL72 MLPerf (Llama 2 70B 1,136,100; gpt-oss-120B 1,197,710): NVIDIA MLPerf hub —
  https://developer.nvidia.com/ai-hardware-benchmarks ; CoreWeave v6.1 release —
  https://www.plushcap.com/content/coreweave/blog/coreweave-coreweave-leads-cloud-providers-in-mlperf-inference-v61-performance-with-nvidia-blackwell-ultra
- GB300 NVL72 DeepSeek-R1 673,936 (prior verified anchor, MLPerf v6.0) — via NVIDIA
  MLPerf hub / MLCommons v6.0 submissions.
- RTX 5090 batched serving (Qwen3.8-27B NVFP4, 32-concurrent, 1,361 tok/s;
  ComputingForGeeks via GPUwerk) — https://gpuwerk.com/blog/rtx-5090-llm-benchmarks/
- RTX 5090 batched cross-check (2× 5090, llama.cpp, dense 27B) —
  https://gruency.com/research/local-ai-two-rtx-5090
- RTX PRO 5000 specs (2,064 AI TOPS, 1,344 GB/s, 48/72 GB): NVIDIA —
  https://www.nvidia.com/en-us/products/workstations/professional-desktop-gpus/rtx-pro-5000/
- RTX PRO 5000 single-stream medians (70B Q4 23.7 tok/s): SpecPicks —
  https://specpicks.com/benchmarks/nvidia-rtx-pro-5000-blackwell
- RTX PRO 6000 / RTX 5090 AI TOPS (4,000 / 3,352): NVIDIA specs via OverGPU —
  https://overgpu.com/compare/rtx-5090-vs-rtx-pro-6000
- Iris Xe generation rates (6.6 tok/s Qwen2.5-7B; 10 tok/s Llama 2 7B): Big Iron —
  https://www.bigiron.cc/guides/old-business-laptop-igpus-for-local-llms-iris-xe-and-vega-via-vulkan ;
  Hearthscale — https://hearthscale.com/blog/local-ai-intel-gpu
