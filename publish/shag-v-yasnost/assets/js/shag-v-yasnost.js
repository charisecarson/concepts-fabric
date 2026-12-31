(() => {
  const burger = document.querySelector('.burger');
  const menu = document.querySelector('#navigation');

  function showMenu(open) {
    if (!burger || !menu) return;
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }

  if (burger && menu) {
    burger.addEventListener('click', () => {
      const opening = !menu.classList.contains('open');
      showMenu(opening);
      if (opening) {
        const firstLink = menu.querySelector('a');
        if (firstLink) firstLink.focus({ preventScroll: true });
      }
    });

    document.addEventListener('click', (event) => {
      if (!burger.contains(event.target) && !menu.contains(event.target)) {
        showMenu(false);
      }
    });

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => showMenu(false));
    });

    document.addEventListener('focusin', (event) => {
      if (!menu.contains(event.target) && !burger.contains(event.target)) {
        showMenu(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.classList.contains('open')) {
        showMenu(false);
        burger.focus({ preventScroll: true });
      }
    });

    window.matchMedia('(max-width: 950px)').addEventListener('change', () => showMenu(false));
  }

  if (window.self !== window.top) {
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (event) => {
        const targetId = link.getAttribute('href').slice(1);
        const target = document.getElementById(targetId);
        if (!target || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        showMenu(false);
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'start' });
      });
    });
  }

  const topics = document.querySelector('.topics-nav');
  if (!topics) return;

  const buttons = Array.from(topics.querySelectorAll('button'));
  const panels = buttons.map((button) => document.getElementById(button.getAttribute('aria-controls')));
  const mobile = window.matchMedia('(max-width: 760px)');
  let active = 0;

  function select(index) {
    active = index;
    buttons.forEach((button, i) => {
      const selected = index === i;
      button.tabIndex = mobile.matches || selected ? 0 : -1;
      button.setAttribute(mobile.matches ? 'aria-expanded' : 'aria-selected', String(selected));
      if (panels[i]) panels[i].hidden = !selected;
    });
  }

  function layoutTopics() {
    const small = mobile.matches;
    topics.setAttribute('role', small ? 'group' : 'tablist');
    buttons.forEach((button, i) => {
      const panel = panels[i];
      button.removeAttribute(small ? 'aria-selected' : 'aria-expanded');
      if (small) {
        button.removeAttribute('role');
        if (panel) {
          panel.setAttribute('role', 'region');
          panel.removeAttribute('tabindex');
          button.after(panel);
        }
      } else {
        if (panel) {
          topics.parentElement.append(panel);
          panel.setAttribute('role', 'tabpanel');
          panel.tabIndex = 0;
        }
        button.setAttribute('role', 'tab');
      }
    });
    select(Math.max(0, active));
  }

  buttons.forEach((button, i) => {
    button.addEventListener('click', () => {
      select(mobile.matches && active === i ? -1 : i);
      if (mobile.matches && button.getBoundingClientRect().top < 0) {
        button.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    });

    button.addEventListener('keydown', (event) => {
      if (mobile.matches) return;
      const count = buttons.length;
      const map = {
        ArrowRight: (i + 1) % count,
        ArrowLeft: (i + count - 1) % count,
        Home: 0,
        End: count - 1,
      };
      if (typeof map[event.key] !== 'number') return;
      event.preventDefault();
      const next = map[event.key];
      select(next);
      buttons[next].focus();
    });
  });

  mobile.addEventListener('change', layoutTopics);
  layoutTopics();
})();
