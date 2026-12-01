---
layout: rahf-project
nav: false
permalink: /rahf/
title: "RAHF: Reward-Amplified Human Feedback for Closed-Loop Policy Fine-Tuning"
page_title: "RAHF: Reward-Amplified Human Feedback for Closed-Loop Policy Fine-Tuning"
abstract: "RAHF fine-tunes a pretrained policy with one round of human intervention and one round of reward-selected rollouts. We evaluate it on closed-loop driving and robotic table wiping."
venue: NeurIPS 2026
authors:
  - name: Haoyuan Cai
    url: https://github.com/victorique-de-blois
  - name: Seth Z. Zhao
    url: https://sethzhao506.github.io/
  - name: Jason Zhang
    url: https://www.linkedin.com/in/jasonszhang/
  - name: Bolei Zhou
    url: https://boleizhou.github.io/
institution: "Department of Computer Science, University of California, Los Angeles"
resources:
  - label: Poster
    url: /assets/img/rahf/RAHF_Poster.pdf
  - label: Demo Video
    url: "#demo-video"
  - label: Paper
    url: /assets/img/rahf/RAHF_paper.pdf
---

<div class="teaser-player" id="demo-video">
  <video loop muted playsinline controls preload="metadata" poster="{{ '/assets/img/rahf/overview-still.jpg' | relative_url }}" aria-label="Three BridgeSim driving scenarios. Compare pretrained DrivoR, the Stage 1 policy and the full RAHF policy.">
    <source src="{{ '/assets/img/rahf/overview.webm' | relative_url }}" type="video/webm">
    <source src="{{ '/assets/img/rahf/overview.mp4' | relative_url }}" type="video/mp4">
    <a href="{{ '/assets/img/rahf/overview.mp4' | relative_url }}">Download the driving comparison</a>
  </video>
</div>

<!--research-section-splitter-->

## Summary

**Reward-Amplified Human Feedback (RAHF)** teaches a pretrained policy to recover from its own mistakes with one round of human supervision.

* A human takes over when the policy is about to fail, adding recovery actions to the trajectories the policy can learn from.
* In the second round, a **verifiable reward** scores the improved policy’s proposals and chooses which trajectory to execute. This round runs autonomously.
* A **Policy Adaptation Module (PAM)** learns corrections in a parallel planning branch while keeping the pretrained weights frozen.

On BridgeSim-NavHard, human-guided RAHF raises DrivoR’s driving score from **43.02 to 78.90**. A human monitors **3,000 of the 6,000** closed-loop training samples.

<!--research-section-splitter-->

## Motivation

<figure class="research-image figure-overview">
  <a href="{{ '/assets/img/rahf/overview.png' | relative_url }}" aria-label="Enlarge the two-stage RAHF overview"><img class="my-image" src="{{ '/assets/img/rahf/overview.png' | relative_url }}" loading="lazy" alt="A human takes over from the base driving policy. After fine-tuning, a reward selects the best trajectory from the improved policy’s proposals."></a>
</figure>

A driver trained on expert logs sees what to do when the car is in the right lane and facing the right direction. If its own steering drifts, it can reach a state absent from those logs. At that point even its highest-scoring plan may lead to a collision.

A human can show the agent **how to recover** in such a state. Once the policy can propose a recovery, the simulator can cheaply compare its alternatives for safety, comfort and route progress. RAHF uses that division of labor to turn a small set of interventions into a second round of training data.

<!--research-section-splitter-->

## Reward-Amplified Human Feedback

**Stage 1 · Human intervention.** The pretrained policy drives under human supervision. At a takeover, we add the human’s trajectory to the policy’s candidate group and score the group with the verifiable reward. Training on these groups gives the policy a wider range of recovery actions.

**Stage 2 · Reward-amplified rollouts.** At each new state, the improved policy proposes several trajectories. The verifiable reward selects the best one to execute. We keep the entire group and its scores for the next update.

<figure class="research-image figure-method">
  <a href="{{ '/assets/img/rahf/objective.png' | relative_url }}" aria-label="Enlarge the RAHF training objective"><img class="my-image" src="{{ '/assets/img/rahf/objective.png' | relative_url }}" loading="lazy" alt="Groups of candidate trajectories are scored in both stages. Above-average candidates become weighted training targets."></a>
</figure>

**Learning from each group.** Above-average candidates receive positive weights based on their reward advantage. The trajectory loss moves the nearest current proposal toward each target. A second loss teaches the policy’s scorer to estimate the reward for every policy proposal. At test time, the learned scorer chooses the action.

---

**Preserving the pretrained policy.** PAM freezes the perception backbone and original planning head. A trainable copy of the head adds a correction to the original output. Zero-initialized projections let training start from the pretrained behavior.

<figure class="research-image figure-pam">
  <a href="{{ '/assets/img/rahf/pam.png' | relative_url }}" aria-label="Enlarge the Policy Adaptation Module diagram"><img class="my-image" src="{{ '/assets/img/rahf/pam.png' | relative_url }}" loading="lazy" alt="The frozen perception backbone supplies features to a frozen planning head and to a parallel, trainable residual branch."></a>
</figure>

<!--research-section-splitter-->

## Experiment

**Closed-loop driving.** We evaluate on 421 held-out BridgeSim-NavHard scenarios. Each fine-tuned model uses the same DrivoR checkpoint and 6,000 closed-loop samples. Driving Score measures route completion together with safety and driving quality.

<div class="data-wrap">
  <table aria-label="Selected BridgeSim-NavHard driving scores from Table 1 of the paper">
    <thead><tr><th scope="col">Policy</th><th scope="col">Teacher</th><th scope="col">Driving Score ↑</th></tr></thead>
    <tbody>
      <tr><td>DrivoR (pretrained)</td><td>—</td><td>43.02</td></tr>
      <tr><td>PVP</td><td>Human</td><td>64.04</td></tr>
      <tr><td>AWR</td><td>Human</td><td>65.34</td></tr>
      <tr class="ours"><td><b>RAHF</b></td><td>Human</td><td><b>78.90</b></td></tr>
    </tbody>
  </table>
</div>

**How much supervision is needed?** RAHF requires about 830 takeover steps during 3,000 monitored steps. PVP uses about 1,290 takeover steps during 6,000 monitored steps. With only Stage 1, RAHF scores 58.31. Applying Stage 2 directly to the pretrained model gives 45.51.

**Zero-shot transfer.** On hard HUGSIM scenes, the pretrained policy scores 19.4 and RAHF scores **30.3** on the HD-Score metric, after training only in BridgeSim. The right panel shows the policies approaching the same vehicle in HUGSIM.

<figure class="research-image figure-result">
  <a href="{{ '/assets/img/rahf/qualitative.png' | relative_url }}" aria-label="Enlarge the driving comparisons in MetaDrive and HUGSIM"><img class="my-image" src="{{ '/assets/img/rahf/qualitative.png' | relative_url }}" loading="lazy" alt="Left, RAHF steers around a truck in MetaDrive. Right, in HUGSIM the pretrained policy collides at four seconds while RAHF passes on the left."></a>
</figure>

**Robotic manipulation.** On RoboSuite Table Wiping, each learned method trains on 5,000 samples. Across 100 evaluation episodes, RAHF succeeds in **93%**, compared with **81%** for reward-weighted regression (RWR) and **79%** for advantage-weighted regression (AWR).

<!--research-section-splitter-->

## Related Works from Us

* **[Predictive Preference Learning (NeurIPS 2025)](https://metadriverse.github.io/ppl/)** uses predicted trajectories to help a human anticipate failures and to teach the policy from takeovers.
* **[Adaptive Intervention Mechanism (ICML 2025)](https://metadriverse.github.io/aim/)** learns when a robot should ask a human to take over.
* **[BridgeSim (CoRL 2026)](https://vail-ucla.github.io/BridgeSim/)** reconstructs logged driving scenarios for closed-loop evaluation. RAHF collects its driving rollouts there.

<!--research-section-splitter-->

## Reference

**RAHF: Reward-Amplified Human Feedback for Closed-Loop Policy Fine-Tuning (NeurIPS 2026)**

<div class="code-display-wrapper">
<button type="button" class="copy" aria-label="Copy BibTeX citation" aria-live="polite">Copy</button>
<pre><code id="citation">@inproceedings{cai2026rahf,
  title     = {{'{'}}{RAHF}: Reward-Amplified Human Feedback for Closed-Loop Policy Fine-Tuning},
  author    = {Cai, Haoyuan and Zhao, Seth Z. and Zhang, Jason and Zhou, Bolei},
  booktitle = {Advances in Neural Information Processing Systems},
  year      = {2026}
}</code></pre>
</div>
