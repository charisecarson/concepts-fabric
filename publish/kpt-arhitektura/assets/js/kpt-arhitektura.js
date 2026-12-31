(() => {
  const menu = document.querySelector('.menu');
  const navigation = document.getElementById('mobile-nav');

  const closeMenu = () => {
    if (!menu || !navigation) return;
    menu.setAttribute('aria-expanded', 'false');
    navigation.hidden = true;
  };

  if (menu && navigation) {
    menu.hidden = false;
    menu.addEventListener('click', () => {
      if (!navigation.hidden) {
        closeMenu();
        return;
      }
      navigation.hidden = false;
      menu.setAttribute('aria-expanded', 'true');
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !navigation.hidden) {
        closeMenu();
        menu.focus({ preventScroll: true });
      }
    });

    document.addEventListener('click', (event) => {
      if (!navigation.hidden && !menu.contains(event.target) && !navigation.contains(event.target)) {
        closeMenu();
      }
    });

    navigation.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 760) closeMenu();
    });
  }

  if (window.self !== window.top) {
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (event) => {
        const targetId = link.getAttribute('href').slice(1);
        const target = document.getElementById(targetId);
        if (!target || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        closeMenu();
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'start' });
      });
    });
  }

  const list = document.querySelector('.tabs');
  if (!list) return;

  const buttons = Array.from(list.querySelectorAll('button'));
  const panels = buttons.map((button) => document.getElementById(button.getAttribute('aria-controls')));

  function select(index) {
    buttons.forEach((button, i) => {
      const active = i === index;
      button.tabIndex = active ? 0 : -1;
      button.setAttribute('aria-selected', String(active));
      if (panels[i]) panels[i].hidden = !active;
    });
  }

  list.setAttribute('role', 'tablist');
  buttons.forEach((button, index) => {
    button.setAttribute('role', 'tab');
    if (panels[index]) {
      panels[index].setAttribute('role', 'tabpanel');
      panels[index].setAttribute('aria-labelledby', button.id);
    }
    button.addEventListener('click', () => select(index));
    button.addEventListener('keydown', (event) => {
      const count = buttons.length;
      const keys = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: count - 1 };
      if (window.innerWidth <= 760) {
        keys.ArrowUp = index - 2;
        keys.ArrowDown = index + 2;
      }
      if (!Object.prototype.hasOwnProperty.call(keys, event.key)) return;
      event.preventDefault();
      const next = (keys[event.key] + count) % count;
      select(next);
      buttons[next].focus();
    });
  });

  select(0);
  list.hidden = false;
})();
