/* Presentation helpers only. Nothing here monitors or restarts any service. */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  // Mobile menu
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');

  function setMenu(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', function () {
    setMenu(!nav.classList.contains('open'));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') setMenu(false);
  });

  // Illustrated recovery walkthrough
  var steps = document.querySelectorAll('.steps li');
  var stage = document.querySelector('.stage');
  var caption = stage.querySelector('.stage-caption');
  var status = stage.querySelector('.stage-status');
  var playButton = stage.querySelector('[data-action="play"]');
  var labels = { ok: 'Running', down: 'Stopped', detect: 'CRITICAL', script: 'Recovering', restart: 'Restarting' };
  var index = -1;
  var timer = null;

  function show(i) {
    index = (i + steps.length) % steps.length;
    steps.forEach(function (step, n) {
      step.classList.toggle('current', n === index);
    });
    var step = steps[index];
    stage.setAttribute('data-state', step.dataset.state);
    status.textContent = labels[step.dataset.state];
    caption.textContent = 'Step ' + (index + 1) + ': ' + step.dataset.caption;
  }

  function stop() {
    clearInterval(timer);
    timer = null;
    playButton.textContent = 'Play';
  }

  function play() {
    show(index >= steps.length - 1 ? 0 : index + 1);
    playButton.textContent = 'Pause';
    timer = setInterval(function () {
      show(index + 1);
      if (index === steps.length - 1) stop();
    }, 2500);
  }

  stage.addEventListener('click', function (e) {
    var action = e.target.dataset.action;
    if (!action) return;
    if (action === 'play') {
      if (timer) stop(); else play();
      return;
    }
    stop();
    if (action === 'next') show(index + 1);
    if (action === 'prev') show(index <= 0 ? steps.length - 1 : index - 1);
  });

  // Highlight the section being read
  if ('IntersectionObserver' in window) {
    var links = nav.querySelectorAll('a');
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id === 'architecture' ? 'infrastructure' : entry.target.id;
        links.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('href') === '#' + id);
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('main section').forEach(function (s) { observer.observe(s); });
  }
})();
