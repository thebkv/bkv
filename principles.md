---
layout: default
title: "Foundational Principles"
permalink: /principles/
updated: "2027-01-01"
---

{% include study-nav.html active="principles" %}

# Foundational Principles

These principles guide the Bible Key Vision's inward reading of Scripture. Begin with the teachings of Jesus, then develop and test each understanding against Scripture itself.

<div class="bkv-directory-grid">
  <a class="bkv-directory-card bkv-directory-primary" id="p000--the-savior-test" href="{{ '/principles/p000/' | relative_url }}">
    <span class="bkv-card-id">P000 · Governing principle</span>
    <span class="bkv-card-title">The Savior Test</span>
    <span class="bkv-card-description">Begin with what Jesus taught and demonstrated. Test each interpretation against His words and the natural reading of Scripture.</span>
    <span class="bkv-card-arrow" aria-hidden="true">→</span>
  </a>
  <a class="bkv-directory-card" id="p001--the-authority-of-awakened-faith" href="{{ '/principles/p001/' | relative_url }}">
    <span class="bkv-card-id">P001</span>
    <span class="bkv-card-title">The Authority of Awakened Faith</span>
    <span class="bkv-card-description">Consider spiritual authority, the disciples' unbelief, and the place of prayer and fasting.</span>
    <span class="bkv-card-arrow" aria-hidden="true">→</span>
  </a>
  <a class="bkv-directory-card" id="p002--children-as-aspects-of-the-disciple" href="{{ '/principles/p002/' | relative_url }}">
    <span class="bkv-card-id">P002</span>
    <span class="bkv-card-title">Children as Aspects of the Disciple</span>
    <span class="bkv-card-description">Explore how the experiences and relationships of children can reveal what is happening within the disciple.</span>
    <span class="bkv-card-arrow" aria-hidden="true">→</span>
  </a>
  <a class="bkv-directory-card" id="p003--the-name-reveals-the-subject" href="{{ '/principles/p003/' | relative_url }}">
    <span class="bkv-card-id">P003</span>
    <span class="bkv-card-title">The Name Reveals the Subject</span>
    <span class="bkv-card-description">Investigate names in Scripture and the spiritual idea each story or book develops.</span>
    <span class="bkv-card-arrow" aria-hidden="true">→</span>
  </a>
  <a class="bkv-directory-card" id="p004--genealogy-as-spiritual-narrative" href="{{ '/principles/p004/' | relative_url }}">
    <span class="bkv-card-id">P004</span>
    <span class="bkv-card-title">Genealogy as Spiritual Narrative</span>
    <span class="bkv-card-description">Follow the succession of generations and changes of name as clues to spiritual development.</span>
    <span class="bkv-card-arrow" aria-hidden="true">→</span>
  </a>
  <a class="bkv-directory-card" id="p005--the-bible-is-the-best-concordance" href="{{ '/principles/p005/' | relative_url }}">
    <span class="bkv-card-id">P005</span>
    <span class="bkv-card-title">The Bible Is the Best Concordance</span>
    <span class="bkv-card-description">Discover the meaning of a symbol by following its actual uses and functions throughout Scripture.</span>
    <span class="bkv-card-arrow" aria-hidden="true">→</span>
  </a>
  <a class="bkv-directory-card" id="p006--the-fractal-nature-of-the-bible" href="{{ '/principles/p006/' | relative_url }}">
    <span class="bkv-card-id">P006</span>
    <span class="bkv-card-title">The Fractal Nature of the Bible</span>
    <span class="bkv-card-description">Follow the recurring movements of separation, deliverance and restoration, from the whole Bible to a single verse.</span>
    <span class="bkv-card-arrow" aria-hidden="true">→</span>
  </a>
</div>

<h2 id="research-in-practice">Research in practice</h2>

<div class="bkv-directory-grid bkv-directory-single">
  <a class="bkv-directory-card" href="{{ '/the-twelve/' | relative_url }}">
    <span class="bkv-card-title">The Twelve: The Names Reveal the Subject</span>
    <span class="bkv-card-description">A study of the names of the twelve Minor Prophets, their roles in their respective books, and the possible progression toward the coming of Jesus.</span>
    <span class="bkv-card-arrow" aria-hidden="true">→</span>
  </a>
</div>

[Explore the BKV research directory]({{ '/research/' | relative_url }}) · [Read all seven principles on one page]({{ '/principles/full/' | relative_url }})

<script>
(function () {
  function followLegacyAnchor() {
    if (!location.hash) return;
    let hash;
    try { hash = decodeURIComponent(location.hash.slice(1)); } catch (_) { return; }
    const card = document.getElementById(hash);
    if (card && card.classList.contains('bkv-directory-card') && hash.startsWith('p00')) {
      location.replace(card.href);
    } else if (!card) {
      location.replace("{{ '/principles/full/' | relative_url }}" + location.hash);
    }
  }
  followLegacyAnchor();
})();
</script>
