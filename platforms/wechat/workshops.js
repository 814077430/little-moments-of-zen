function workshopRabbit(ui) {
  ui.hint('按住向下梳开兔兔身上的打结软毛');

  const tufts = [
    [424, 311, -14, .94], [500, 304, 7, 1.06], [576, 312, 14, .92],
    [456, 373, -9, 1.08], [544, 375, 9, .98],
    [419, 438, -16, 1.02], [576, 439, 15, 1.04]
  ].map(([x, y, tilt, size]) => {
    const root = ui.add(`<g transform="translate(${x} ${y})" aria-hidden="true">
      <g>
        <g transform="rotate(${tilt}) scale(${size})" stroke-linecap="round" stroke-linejoin="round">
          <path fill="#aa938b" opacity=".19" d="M-28 8Q-36-6-18-15Q-12-27 1-20Q16-26 26-13Q37 0 23 13Q12 25-5 18Q-20 22-28 8Z"/>
          <path fill="#f1e8e3" stroke="#b2a095" stroke-opacity=".72" stroke-width="1.3" d="M-27 1Q-24-7-17-10Q-20-13-24-13Q-13-18-6-13Q1-22 11-19Q8-16 8-14Q20-19 27-9Q19-10 18-7Q30-4 27 7Q23 2 19 3Q25 11 16 15Q14 10 8 11Q0 19-10 14Q-5 12-5 9Q-17 15-23 6Q-17 7-16 3Q-22-1-27 1Z"/>
          <path fill="#fffaf3" d="M-17-7Q-9-12-3-8Q-2-15 5-16Q4-12 9-10Q17-14 22-9Q12-8 12-5Q8-1 17 3Q8 3 5 7Q-3 12-9 7Q-5 2-12-1Q-15-1-19 1Q-17-4-13-4Z"/>
          <path fill="none" stroke="#ae948b" stroke-opacity=".85" stroke-width="1.4" d="M-18 2C-7-9 12-11 11-1C10 5-1 7-3 1C-5-4 6-5 5-1M-12 10Q-6 8-6 5M11 8Q18 8 21 4"/>
          <path fill="none" stroke="#c0a9a0" stroke-width="1.1" stroke-opacity=".78" d="M-25-2Q-30-3-33 1M-12-12Q-16-18-20-18M14-13Q19-20 25-19M22 7Q29 8 32 13M-8 14Q-14 19-20 16"/>
          <path fill="none" stroke="#fffdf6" stroke-width="1.6" d="M-11-5Q-6-9-1-9M-2 11Q1 10 4 8M16-5Q19-4 21-1"/>
        </g>
        <path d="m-5 23 5 4 5-4" fill="none" stroke="#987c74" stroke-opacity=".68" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g opacity="0" transform="rotate(${tilt * .55})" fill="none" stroke-linecap="round">
        <path stroke="#beaaa0" stroke-opacity=".36" stroke-width="1.5" d="M-18-10Q-23 0-19 11M-7-12Q-13 1-9 13M5-13Q-2 0 1 15M16-10Q9 1 11 14M24-6Q18 2 21 10"/>
        <path stroke="#fffdf5" stroke-opacity=".9" stroke-width="2.1" d="M-16-14Q-22 0-18 9M-3-16Q-10-3-7 11M8-15Q1-3 4 13M20-13Q13-1 15 10"/>
      </g>
      <g opacity="0" fill="none" stroke-linecap="round">
        <path d="M-17-6q-6-7-12-5M13-10q4-9 11-10M19 2q8-5 13-2M-11 12q-7 2-11 8" stroke="#fff8ea" stroke-width="2.3"/>
        <path d="M-17-6q-6-7-12-5M13-10q4-9 11-10M19 2q8-5 13-2M-11 12q-7 2-11 8" stroke="#c7a999" stroke-width="1"/>
      </g>
    </g>`);
    const [knot, smooth, wisps] = root.children;
    return {x, y, knot, smooth, wisps, done: false};
  });

  const joy = ui.add(`<g opacity="0" aria-hidden="true">
    <g><g transform="translate(363 202) rotate(-19)">
      <path d="M0 12C-5 7-14 2-13-5C-12-12-4-13 0-7C4-13 12-12 13-5C14 2 5 8 0 12Z" fill="#dc998b" stroke="#a86661" stroke-opacity=".56" stroke-width="1.3"/>
      <path d="M-9-5Q-8-9-4-7" fill="none" stroke="#fff0df" stroke-width="1.7" stroke-linecap="round"/>
    </g></g>
    <g><g transform="translate(644 178) rotate(16) scale(.78)">
      <path d="M0 13C-4 8-13 3-13-4C-13-11-4-13 0-6C4-13 13-11 13-4C13 3 4 8 0 13Z" fill="#e7ae91" stroke="#ab6e62" stroke-opacity=".52" stroke-width="1.35"/>
      <path d="M-9-4Q-8-8-4-7" fill="none" stroke="#fff2db" stroke-width="1.7" stroke-linecap="round"/>
    </g></g>
    <g fill="#f0bd9b" stroke="#aa766a" stroke-opacity=".46" stroke-width="1.1">
      <path d="M379 167Q372 157 381 150Q386 160 379 167Z"/>
      <path d="M344 241Q332 241 332 231Q343 232 344 241Z"/>
      <path d="M653 229Q646 222 654 213Q659 222 653 229Z"/>
      <path d="M625 254Q627 246 635 247Q634 255 625 254Z"/>
    </g>
    <path d="M351 170v10m-5-5h10m310 24v10m-5-5h10" fill="none" stroke="#efc188" stroke-width="1.7" stroke-linecap="round"/>
  </g>`);

  const relaxed = ui.add(`<g opacity="0" aria-hidden="true">
    <defs><radialGradient id="bunnyFur"><stop stop-color="#fff9ef"/><stop offset=".76" stop-color="#fff9ef"/><stop offset="1" stop-color="#fff9ef" stop-opacity="0"/></radialGradient></defs>
    <g fill="url(#bunnyFur)"><ellipse cx="446" cy="199" rx="41" ry="42"/><ellipse cx="559" cy="199" rx="41" ry="42"/></g>
    <path d="M424 204q21-23 44-3m69 0q21-20 44 3" fill="none" stroke="#603a39" stroke-width="5" stroke-linecap="round"/>
  </g>`);
  const brush = ui.add(`<g visibility="hidden" aria-hidden="true">
    <g transform="rotate(29)" stroke-linejoin="round">
      <ellipse cx="5" cy="5" rx="27" ry="12" fill="#613b33" opacity=".13"/>
      <path d="M12-9C25-6 34-8 46-9C53-9 56-2 51 2C46 7 32 2 13 5Z" fill="#aa6b50" stroke="#765042" stroke-width="1.3"/>
      <path d="M19-7C31-4 41-8 48-7Q53-6 51-3C41-5 33 0 19-3Z" fill="#eab389"/>
      <path d="M-19 0Q-19 11-8 11H9Q18 10 19 0Z" fill="#f3d8ad" stroke="#98775f" stroke-width="1.2"/>
      <path d="M-14 3v5m5-5v6m5-6v7m5-7v7m5-7v6m5-6v5m5-5v3" fill="none" stroke="#b28a6f" stroke-width="1.1" stroke-linecap="round"/>
      <path d="M-19-1Q-23-5-21-10Q-19-15-10-15H10Q20-15 22-9Q24-4 19-1Q0 3-19-1Z" fill="#8aa497" stroke="#546b62" stroke-width="1.4"/>
      <path d="M-17-8Q-17-12-9-12H11Q16-12 18-9Q1-11-17-8Z" fill="#c6d6bb"/>
      <path d="M-15-4Q0-2 16-4" fill="none" stroke="#e3c5a1" stroke-width="1.5" stroke-linecap="round"/>
      <ellipse cx="47" cy="-3.5" rx="2" ry="1.35" fill="#805543"/>
    </g>
  </g>`);

  const total = tufts.length;
  let brushed = 0, held = null, target = null, entryY = 0, peakY = 0, blockedY = null;

  function play(el, frames, duration) {
    // ui.reducedMotion() is the reduced-motion flag. Base attributes are the resting frame.
    if (ui.active() && !ui.reducedMotion() && typeof el.animate === 'function') {
      el.animate(frames, {duration, easing: 'ease-out'});
    }
  }

  function findEntry(p) {
    let nearest = null, score = Infinity;
    for (const tuft of tufts) {
      const dx = p.x - tuft.x, dy = p.y - tuft.y;
      if (tuft.done || Math.abs(dx) > 35 || dy < -44 || dy > 11) continue;
      const d = dx * dx + .45 * dy * dy;
      if (d < score) { nearest = tuft; score = d; }
    }
    return nearest;
  }

  function arm(tuft, y) {
    target = tuft;
    entryY = peakY = y;
  }

  function inLane(tuft, p) {
    return Math.abs(p.x - tuft.x) <= 35 && p.y >= tuft.y - 46 && p.y <= tuft.y + 42;
  }

  function showBrush(p) {
    brush.setAttribute('transform', `translate(${p.x} ${p.y})`);
    brush.setAttribute('visibility', 'visible');
  }

  function cancel() {
    held = target = blockedY = null;
    brush.setAttribute('visibility', 'hidden');
  }

  function clearTuft(tuft, strokeEnd) {
    tuft.done = true;
    tuft.knot.setAttribute('opacity', '0');
    tuft.smooth.setAttribute('opacity', '1');
    play(tuft.wisps, [
      {opacity: .9, transform: 'translate(0px, 2px)'},
      {opacity: 0, transform: 'translate(8px, -17px)'}
    ], 350);
    target = null;
    blockedY = strokeEnd;
    brushed++;
    if (brushed === total) {
      cancel();
      relaxed.setAttribute('opacity', '1');
      play(relaxed,[{opacity:0},{opacity:1}],220);
      joy.setAttribute('opacity', '1');
      play(joy.children[0], [{opacity: 0, transform: 'translate(6px, 18px)'}, {opacity: 1, transform: 'translate(0px, 0px)'}], 460);
      play(joy.children[1], [{opacity: 0, transform: 'translate(-7px, 24px)'}, {opacity: 1, transform: 'translate(0px, 0px)'}], 560);
      play(joy.children[2], [{opacity: .15, transform: 'translateY(11px)'}, {opacity: 1, transform: 'translateY(0px)'}], 490);
    }
    // The last step may synchronously snapshot the SVG and deactivate this level.
    ui.step(tuft.x, tuft.y, {frequency: [392, 440, 494, 523, 587, 659, 784][brushed - 1], haptic: 11});
  }

  function down(p) {
    if (held || !ui.active() || p.x < 370 || p.x > 630 || p.y < 260 || p.y > 488) return false;
    held = {x: p.x, y: p.y};
    arm(findEntry(p), p.y);
    showBrush(p);
    return true;
  }

  function move(p) {
    if (!held) return;
    if (!ui.active()) { cancel(); return; }
    const from = held;
    held = {x: p.x, y: p.y};
    showBrush(p);
    if (blockedY !== null) {
      blockedY = Math.max(blockedY, p.y);
      if (p.y > blockedY - 16) return;
      blockedY = null; // Lift back up to start a fresh pass without releasing.
    }

    const dx = p.x - from.x, dy = p.y - from.y;
    if (dy <= 0 || dy < Math.abs(dx) * .55) {
      if (target && (!inLane(target, p) || p.y < peakY - 8 ||
          (dy >= 0 && Math.abs(dx) > 7))) target = null;
      return;
    }
    const distance = Math.hypot(dx, dy);
    const local = distance <= 132;
    // A sparse event still sweeps the armed tuft. A large jump may finish that
    // local sweep, but cannot search the space it jumped over for new tufts.
    if (!local && !target) return;
    const span = local ? 1 : 104 / distance;
    const samples = Math.ceil(distance * span / 4);
    for (let i = 0; i <= samples; i++) {
      const t = i * span / samples;
      const q = {x: from.x + dx * t, y: from.y + dy * t};
      if (target && !inLane(target, q)) target = null;
      if (!target) {
        if (!local) break;
        arm(findEntry(q), q.y);
      }
      if (!target) continue;
      peakY = Math.max(peakY, q.y);
      if (q.y >= target.y + 14 && q.y - entryY >= 24) {
        clearTuft(target, p.y);
        return; // Never credit more than one tuft on a single downward pass.
      }
    }
    if (!local) target = null;
  }

  function up(p) {
    if (held && p) move(p); // Include the last segment even if no move event came in.
    cancel();
  }

  return {total, down, move, up, cancel};
}

// Level 41 (display 36). Overlay for the squirrel and its empty tabletop.
function workshopSquirrel(ui) {
  ui.hint('轻点榛果两次，先敲裂外壳，再剥出果仁');

  const kernelArt = `<ellipse cy="16" rx="20" ry="5" fill="#78553c" opacity=".16"/>
    <path d="M-17-7C-15-16-3-21 5-19C16-17 21-8 18 2C15 12 8 18 1 18C-11 16-21 4-17-7Z" fill="#eac07f" stroke="#9c6442" stroke-width="1.45"/>
    <path d="M0-18C14-18 21-8 18 2C15 13 8 18 1 18C-6 17-13 11-16 5C-8 12 0 13 7 7Q18-2 9-10Q7-14 0-18Z" fill="#bd7d4e" opacity=".6"/>
    <path d="M-14-8C-8-17 3-18 10-11C1-13-3-8-3-3C-5 3-11 6-15 1Q-17-3-14-8Z" fill="#f8dfaa"/>
    <path d="M-10-8Q-12-3-10 0M3-12Q-5-5-4 4Q-3 10 1 14M10-8Q11-1 6 6" fill="none" stroke="#a87958" stroke-opacity=".7" stroke-width="1.25" stroke-linecap="round"/>
    <path d="M-7-11Q-4-14 1-14" fill="none" stroke="#fff0cc" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M-9-15Q-6-18-2-17Q-4-13-8-12Z" fill="#a36b49" opacity=".7"/>`;

  const nuts = [
    [320, 402, -18, 1.00, '#a75c3c', '#713e31', '#d79561', '#b88d5c'],
    [412, 372,  11,  .92, '#b26b42', '#794535', '#e5a66a', '#c59e6b'],
    [503, 439,  -8, 1.04, '#8f4d3a', '#65372e', '#ca825b', '#ae855b'],
    [594, 373, -12,  .96, '#be794a', '#84503a', '#e8ad72', '#c8a271'],
    [681, 410,  20, 1.01, '#a46148', '#713d35', '#d89368', '#b9936c']
  ].map(([x, y, turn, scale, shellColor, shade, light, cap]) => {
    const root = ui.add(`<g transform="translate(${x} ${y})" aria-hidden="true">
      <g>
        <ellipse cy="23" rx="30" ry="8" fill="#6f4831" opacity=".12"/>
        <ellipse cx="2" cy="24" rx="20" ry="5" fill="#6f4831" opacity=".16"/>
        <g transform="rotate(${turn}) scale(${scale})" stroke-linecap="round" stroke-linejoin="round">
          <path d="M-26-10C-24-22-12-28 1-27C16-27 27-19 28-7C29 5 21 14 12 22Q3 31-2 30Q-7 29-15 22C-24 14-29 3-26-10Z" fill="${shellColor}" stroke="${shade}" stroke-width="1.8"/>
          <path d="M7-25Q27-20 28-7C29 7 18 18 8 26Q2 33-4 28C13 17 21 3 18-7Q17-17 7-25Z" fill="${shade}" opacity=".70"/>
          <path d="M-23-8C-20-16-12-19-4-20C4-21 10-18 13-15C2-15-8-11-11-1Q-15 9-12 16C-21 12-26 1-23-8Z" fill="${light}" opacity=".77"/>
          <path d="M-23-15C-17-26-3-29 10-26Q21-23 25-16C17-18 12-16 5-13Q-9-8-15-14Q-19-17-23-15Z" fill="${cap}" stroke="${shade}" stroke-width="1.3"/>
          <path d="M-21-17Q-11-27 2-25Q12-25 17-21Q6-24-1-21Q-9-18-15-18Z" fill="#ecd1a3" opacity=".69"/>
          <path d="M-12-12C-22-3-15 15-5 23M-3-12C-11 0-6 15 0 25M7-14C13-3 7 14 4 22M15-15C24-7 17 10 10 16" fill="none" stroke="${shade}" stroke-opacity=".77" stroke-width="1.15"/>
          <path d="M-18-8Q-21-1-16 7M-8-8Q-12-2-9 9M3-11Q7-2 3 5M19-11Q23-6 21-1" fill="none" stroke="${light}" stroke-width="1.7"/>
          <path d="M-12-21l2-1m4 3 2-1m8-1 2 .5m4 2h1m-25 7h.1m5 11h.1m14 11h.1" fill="none" stroke="#6e4533" stroke-opacity=".72" stroke-width="1.7"/>
          <path d="M-26-27Q-31-27-33-22M-32-32l-3-3" fill="none" stroke="#f7d49b" stroke-width="1.7" opacity=".88"/>
          <g opacity="0">
            <path d="M-21-9Q-8-12 1-16Q11-21 22-17L19-9Q11-4 5 5L-4 3Q-10 3-14 13Q-22 6-21-9Z" fill="#ecc28b" opacity=".36"/>
            <path d="M-2-26 2-17-4-8 4 1-3 11 4 18 0 29" fill="none" stroke="#f6ce91" stroke-width="4.8" opacity=".92"/>
            <path d="M-2-26 2-17-4-8 4 1-3 11 4 18 0 29m4-28 9-4 6 2M-3 11l-9 3-4 5" fill="none" stroke="#573329" stroke-width="2.2"/>
            <path d="M24-19l6-6m0 11 6-2M-28 5l-6 3" fill="none" stroke="#f7d396" stroke-width="2.15"/>
          </g>
        </g>
      </g>
      <g opacity="0"><g transform="rotate(${turn * .65})">${kernelArt}</g></g>
      <g opacity="0" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="m-22-4-7-4 2 8Zm43-7 9-3-3 7ZM19 13l8 2-5 4Z" fill="${cap}" stroke="${shade}" stroke-width="1"/>
        <path d="M-23-17l-5-5m46 4 4-6m-46 35-4 3" stroke="#f7d596" stroke-width="1.8"/>
      </g>
    </g>`);
    const [shell, kernel, flakes] = root.children;
    return {x, y, turn, scale, shellColor, shade, light, cap, shell, kernel, flakes,
      crack: shell.lastElementChild.lastElementChild, state: 0};
  });

  const worriedEyes = ui.add(`<g class="squirrel-eyes" transform="translate(-5 3)" opacity="1" stroke-linecap="round">
    <path d="M425 186C427 175 434 167 445 166C458 163 469 172 471 187Q451 181 425 186Z" fill="#efb47b"/>
    <path d="M530 187C532 173 543 163 556 166C567 168 575 176 576 186Q550 181 530 187Z" fill="#dfa06d"/>
    <path d="M425 186Q449 181 471 187M530 187Q552 181 576 186" fill="none" stroke="#704339" stroke-width="2"/>
    <path d="M441 160Q451 156 459 149M543 149Q551 156 561 160" fill="none" stroke="#955641" stroke-width="2.3"/>
  </g>`);
  const mouth = ui.add(`<g class="squirrel-mouth" transform="translate(-3 7)" opacity="1">
    <path d="M474 224Q488 220 501 220Q516 220 528 224Q529 251 501 251Q473 251 474 224Z" fill="url(#squirrel-muzzle)"/>
    <path d="M501 220V225M484 239Q501 221 518 239" fill="none" stroke="#89564c" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M493 241Q501 238 509 241" fill="none" stroke="#e6b183" stroke-width="1.6" stroke-linecap="round"/>
  </g>`);
  const feeding = ui.add(`<g opacity="0" aria-hidden="true">
    <ellipse cx="496" cy="371" rx="64" ry="12" fill="#855439" opacity=".12"/>
    <path d="M437 370Q447 379 473 381M517 381Q543 379 554 371" fill="none" stroke="#ffdfa9" stroke-opacity=".65" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M488 345l3-3 3 3-2 3Zm24-9 4-2 2 4-4 1Zm-34 3 2-2 3 2-2 3Z" fill="#e6b77c" stroke="#986447" stroke-width=".9"/>
    <g><g transform="translate(556 306) rotate(23)">
      <path d="M0 10Q-12 3-8-10Q7-8 5 4Z" fill="#eab67e" stroke="#9c614f" stroke-width="1.15"/>
      <path d="M-5-6Q-1-1 0 10" fill="none" stroke="#ffead3" stroke-width="1.4" stroke-linecap="round"/>
    </g></g>
    <path d="M449 318v10m-5-5h10m128-37v8m-4-4h8" fill="none" stroke="#f4d394" stroke-width="1.7" stroke-linecap="round"/>
    <circle cx="567" cy="327" r="2" fill="#eab580"/>
  </g>`);

  const hands = ui.add('<g aria-hidden="true"></g>');
  const splitShell = [
    ['M-2-27C-14-28-24-20-26-10C-29 3-24 14-15 22Q-7 29 0 30L4 18-3 11 4 1-4-8 2-17Z',
      'M-17-13C-24-3-17 12-8 20M-10-12C-15 1-10 13-6 16', 'M-22-16Q-16-26-2-27L2-17Q-9-11-22-16Z'],
    ['M-2-27C14-28 27-19 28-7C29 5 21 14 12 22Q4 30 0 30L4 18-3 11 4 1-4-8 2-17Z',
      'M13-14C22-6 17 11 8 20M7-12Q12-4 8 7', 'M-2-27Q16-29 24-16Q14-19 2-17Z']
  ];

  function workShell(nut, action) {
    const {x, y, turn, scale, shellColor, shade, light, cap} = nut;
    hands.setAttribute('transform', `translate(${x} ${y}) rotate(${turn}) scale(${scale})`);
    // Replacing the one pair restarts its animation even on a quick second tap.
    hands.innerHTML = `<g class="squirrel-grip-action" data-action="${action}">
      ${splitShell.map(([shell, grain, top], i) => {
        const side = i === 0 ? -1 : 1;
        return `<g class="squirrel-grip" style="--squirrel-side:${side}">
          ${action === 'peel' ? `<g stroke-linecap="round" stroke-linejoin="round">
            <path d="${shell}" fill="${shellColor}" stroke="${shade}" stroke-width="1.8"/>
            <path d="${top}" fill="${cap}" stroke="${shade}" stroke-width="1.3"/>
            <path d="${grain}" fill="none" stroke="${light}" stroke-width="1.4"/>
          </g>` : ''}
          <use href="#pluck-hand" transform="translate(${side * 20} -4) scale(${side * .58} .58) translate(-13 -18)"/>
        </g>`;
      }).join('')}
    </g>`;
    const pose=hands.firstElementChild;
    setTimeout(()=>pose.remove(),ui.reducedMotion()?420:540);
  }

  const total = nuts.length;
  const serving = [[453, 369], [474, 361], [496, 370], [518, 361], [539, 369]];
  let opened = 0;

  function play(el, frames, duration) {
    if (ui.active() && !ui.reducedMotion() && typeof el.animate === 'function') {
      el.animate(frames, {duration, easing: 'ease-out'});
    }
  }

  function serve() {
    feeding.setAttribute('opacity', '1');
    for (let i = 0; i < total; i++) {
      const nut = nuts[i];
      const [x, y] = serving[i];
      // Move only the kernel and its shadow, leaving shell flakes at the tap.
      const dx = x - nut.x, dy = y - nut.y;
      nut.kernel.setAttribute('transform', `translate(${dx} ${dy})`);
      nut.kernel.firstElementChild.setAttribute('transform', `rotate(${(i - 2) * 13}) scale(.68)`);
      play(nut.kernel, [
        {transform: 'scale(1.46)'},
        {transform: `translate(${dx * .65}px, ${dy * .65 - 19}px) scale(1.12)`, offset: .61},
        {transform: `translate(${dx}px, ${dy}px)`}
      ], 415 + i * 22);
    }
    play(feeding.children[3], [
      {opacity: 0, transform: 'translate(-9px, 20px)'},
      {opacity: .4, transform: 'translate(-5px, 12px)', offset: .44},
      {opacity: 1, transform: 'translate(0px, 0px)'}
    ], 610);
  }

  function down(p) {
    if (!ui.active()) return false;
    let nut = null, nearest = 1;
    for (const candidate of nuts) {
      if (candidate.state === 2) continue;
      const d = ((p.x - candidate.x) / 43) ** 2 + ((p.y - candidate.y) / 41) ** 2;
      if (d <= nearest) { nut = candidate; nearest = d; }
    }
    if (!nut) return false;
    if (nut.state === 0) {
      nut.state = 1;
      workShell(nut, 'crack');
      nut.crack.setAttribute('opacity', '1');
      play(nut.crack, [{opacity: 0}, {opacity: 0, offset: .42}, {opacity: 1, offset: .6}, {opacity: 1}], 430);
      play(nut.shell, [{transform: 'none'}, {transform: 'none', offset: .46},
        {transform: 'rotate(-5deg)', offset: .60}, {transform: 'rotate(3deg)', offset: .75}, {transform: 'none'}], 390);
      ui.note(294 + nuts.indexOf(nut) * 21, .10);
    } else {
      nut.state = 2;
      workShell(nut, 'peel');
      nut.shell.setAttribute('opacity', '0');
      nut.kernel.setAttribute('opacity', '1');
      opened++;
      const progress = opened / total;
      worriedEyes.setAttribute('opacity', 1 - progress);
      if (opened === total) {
        mouth.setAttribute('opacity', '0');
        serve();
      } else {
        const corners = 239 - 10 * progress;
        mouth.children[1].setAttribute('d', `M501 220V225M484 ${corners}Q501 ${221 + 26 * progress} 518 ${corners}`);
        play(nut.kernel, [{transform: 'scale(.78)'}, {transform: 'scale(1.06)', offset: .62}, {transform: 'scale(1)'}], 250);
      }
      play(nut.flakes, [{opacity: .9}, {opacity: 0, transform: `translate(${nut.x < 500 ? -14 : 14}px, -10px)`}], 255);
      // Update both the shell and the finished offering before the host's step.
      ui.step(nut.x, nut.y, {frequency: [440, 494, 554, 659, 784][opened - 1], haptic: 14});
    }
    return false;
  }

  return {total, down};
}

// Workshop scenes: provide the background illustration separately. Geometry is in
// stage coordinates (0 0 1000 562.5). No SVG IDs, so before/after clones are safe.

// Internal 42 / display 37 — Wax Seal. Keep the ivory envelope clear at (295,242)–(715,475).
function workshopWax(ui) {
  const HOLD_MS = 650;
  const HIT_R = 48;
  const LEASH_R = 62; // allow finger drift without letting one hold seal another spot
  const INITIAL = '按住融化印蜡，圆环满后松手盖印';
  const READY = '印蜡已融化，松手盖印';
  const seals = [
    { x: 382, y: 363, angle: -10, wax: '#a04452', edge: '#652d3e', rim: '#d5767a', light: '#ffd1be', hz: 349.23,
      stamp: 'M0 13C-2 4 0-7 7-14M-1 5C-10 5-13 0-13-6C-6-5-1-2-1 5ZM1-1C2-8 7-9 13-9C12-3 8 0 1-1ZM-1 10C4 4 8 4 13 4C10 10 6 13-1 10Z' },
    { x: 505, y: 347, angle: 6, wax: '#b96933', edge: '#783f28', rim: '#e89952', light: '#ffdfaa', hz: 440,
      stamp: 'M4-13A14 14 0 1 0 12 6A11 11 0 0 1 4-13ZM9-10V-2M5-6H13' },
    { x: 628, y: 371, angle: 12, wax: '#59745d', edge: '#344938', rim: '#8da380', light: '#e0ecc2', hz: 523.25,
      stamp: 'M0 13V7M0 0C-10-7-3-15 0-11C3-15 10-7 0 0ZM0 0C9-8 15 1 9 3C11 9 2 9 0 0ZM0 0C-9-8-15 1-9 3C-11 9-2 9 0 0Z' }
  ];
  const waxRim = 'M-32-8C-34-19-24-23-17-28C-10-33-6-29 1-32C10-35 13-29 19-27C30-26 32-17 31-10C38-2 34 6 31 12C29 22 21 30 11 29C3 35-4 31-11 30C-21 31-26 24-28 17C-35 12-36 3-32-8Z';
  const bead = 'M-13-1C-12-7-7-11-2-14C2-16 7-11 10-7C15-3 16 4 12 8C8 14-3 15-9 10C-12 8-15 3-13-1Z';
  const star = 'M0-7Q1-1 7 0Q1 1 0 7Q-1 1-7 0Q-1-1 0-7Z';
  const root = ui.add(`<g data-workshop="wax" aria-hidden="true">
    ${seals.map(s => `<g transform="translate(${s.x} ${s.y})">
      <g data-wax-target>
        <circle r="36" fill="#fff5dc" fill-opacity=".87" stroke="${s.edge}" stroke-opacity=".64" stroke-width="1.5"/>
        <circle r="30.5" fill="none" stroke="${s.edge}" stroke-width="1.5" stroke-opacity=".58" stroke-dasharray="1 4" stroke-linecap="round"/>
        <g data-wax-melt transform="scale(1)">
          <path d="${bead}" transform="translate(0 2)" fill="#613b35" opacity=".23"/>
          <path d="${bead}" fill="${s.wax}" stroke="${s.edge}" stroke-width="1.5"/>
          <path d="M-9-2Q-7-8-2-10M5-8l1.5 1.5" fill="none" stroke="${s.light}" stroke-width="2" stroke-opacity=".8" stroke-linecap="round"/>
        </g>
        <g data-wax-progress visibility="hidden">
          <circle class="wax-progress-back" r="43" fill="#fff2d9" stroke="${s.edge}" stroke-width="1.5"/>
          <circle r="36" fill="none" stroke="${s.edge}" stroke-opacity=".19" stroke-width="7"/>
          <circle data-wax-arc r="36" pathLength="100" transform="rotate(-90)" fill="none" stroke="${s.wax}" stroke-width="7" stroke-dasharray="0 100"/>
          <g data-wax-ready visibility="hidden" transform="translate(0 -36)">
            <circle r="11" fill="${s.edge}" stroke="#fff6dc" stroke-width="2"/>
            <path d="m-4 .1 2.9 3.1L4.7-3" fill="none" stroke="#fff6dc" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </g>
      </g>
      <g data-wax-print visibility="hidden" transform="rotate(${s.angle})">
        <path d="${waxRim}" transform="translate(1 4)" fill="#4b2c27" opacity=".23"/>
        <path d="${waxRim}" fill="${s.wax}" stroke="${s.edge}" stroke-width="1.6"/>
        <path d="${waxRim}" transform="translate(-1 -1.4) scale(.93)" fill="${s.rim}" opacity=".56"/>
        <path d="M-29 1C-31-10-21-23-13-24M-8-27l4-1M18 23l4-3" fill="none" stroke="${s.light}" stroke-width="2.3" stroke-linecap="round" opacity=".64"/>
        <circle r="23" fill="${s.wax}" stroke="${s.edge}" stroke-width="1.9"/>
        <path d="M-20 10A22 22 0 0 0 20 9" fill="none" stroke="${s.light}" stroke-width="1.45" opacity=".78"/>
        <circle r="18.2" fill="none" stroke="${s.light}" stroke-opacity=".43" stroke-dasharray=".9 2.6" stroke-linecap="round"/>
        <g fill="none" stroke-linejoin="round" stroke-linecap="round">
          <path d="${s.stamp}" transform="translate(.55 1.35)" stroke="${s.edge}" stroke-width="3.15"/>
          <path d="${s.stamp}" stroke="${s.light}" stroke-opacity=".91" stroke-width="1.8"/>
        </g>
      </g>
      <g data-wax-puff opacity="0" fill="${s.rim}" stroke="${s.edge}" stroke-width=".65">
        <path d="${star}" transform="translate(-41 -19)"/>
        <path d="${star}" transform="translate(37 -26) scale(.7)"/>
        <path d="${star}" transform="translate(40 17) scale(.5)"/>
        <circle cx="-31" cy="-36" r="2.5"/><circle cx="31" cy="-37" r="2"/><circle cx="-43" cy="13" r="2"/>
      </g>
    </g>`).join('')}
    <g data-wax-finish visibility="hidden">
      <path d="M335 440Q365 441 393 422M670 445Q639 448 613 428" fill="none" stroke="#788260" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M354 438Q340 430 344 421Q355 425 354 438ZM360 437Q369 428 378 434Q372 441 360 437ZM369 433Q357 424 363 418Q372 421 369 433ZM380 429Q381 420 392 416Q391 425 380 429ZM650 443Q660 433 655 426Q645 430 650 443ZM642 441Q629 437 628 446Q638 451 642 441ZM635 439Q640 428 630 424Q628 432 635 439ZM623 434Q623 426 611 421Q611 430 623 434Z" fill="#83906c" stroke="#6e795a" stroke-width=".85"/>
      <g fill="#ffe3a3" stroke="#a37753" stroke-width=".9">
        <path d="${star}" transform="translate(401 415) scale(.76)"/>
        <path d="${star}" transform="translate(482 403) scale(.65)"/>
        <path d="${star}" transform="translate(565 392) scale(.86)"/>
        <path d="${star}" transform="translate(672 420) scale(.74)"/>
        <circle cx="412" cy="423" r="1.75"/><circle cx="555" cy="404" r="1.6"/><circle cx="680" cy="428" r="1.6"/>
      </g>
      <text class="wax-message" x="500" y="451" text-anchor="middle" fill="#77434c">愿你今天有个好心情。</text>
    </g>
  </g>`);
  const nodes = name => [...root.querySelectorAll(`[data-wax-${name}]`)];
  const targets = nodes('target'), melts = nodes('melt'), progress = nodes('progress');
  const arcs = nodes('arc'), checks = nodes('ready'), prints = nodes('print'), puffs = nodes('puff');
  const finish = root.querySelector('[data-wax-finish]');
  const sealed = seals.map(() => false);
  let count = 0, held = null, frame = null;

  const inside = (p, s, r) => p && Math.hypot(p.x - s.x, p.y - s.y) <= r;
  const visible = (el, show) => el.setAttribute('visibility', show ? 'visible' : 'hidden');

  function resetHold(restoreHint) {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    if (!held) return;
    const { i, ready } = held;
    held = null;
    visible(progress[i], false);
    progress[i].classList.remove('wax-touch-progress');
    visible(checks[i], false);
    arcs[i].setAttribute('stroke-dasharray', '0 100');
    melts[i].setAttribute('transform', 'scale(1)');
    if (ready && restoreHint && ui.active()) ui.hint(INITIAL);
  }

  function tick() {
    frame = null;
    if (!held) return;
    if (!ui.active()) { resetHold(false); return; }
    const t = Math.min(1, (performance.now() - held.start) / HOLD_MS);
    const i = held.i;
    arcs[i].setAttribute('stroke-dasharray', `${(100 * t).toFixed(2)} 100`);
    if (held.motion) melts[i].setAttribute('transform', `scale(${(1 + .47 * t).toFixed(3)} ${(1 + .23 * t).toFixed(3)})`);
    if (t < 1) {
      frame = requestAnimationFrame(tick);
    } else {
      held.ready = true;
      visible(checks[i], true);
      ui.hint(READY);
    }
  }

  function down(p) {
    if (held || count === seals.length || !ui.active()) return false;
    const hitRadius = p.touch ? Math.max(HIT_R, 22 * 1000 / ui.svg.clientWidth) : HIT_R;
    let nearest = hitRadius, i = -1;
    seals.forEach((s, index) => {
      const distance = Math.hypot(p.x - s.x, p.y - s.y);
      if (!sealed[index] && distance <= nearest) { nearest = distance; i = index; }
    });
    if (i < 0) return false;
    held = { i, leash: LEASH_R + hitRadius - HIT_R, start: performance.now(), ready: false, motion: !ui.reducedMotion() };
    progress[i].classList.toggle('wax-touch-progress', !!p.touch);
    visible(progress[i], true);
    frame = requestAnimationFrame(tick);
    return true;
  }

  function move(p) {
    if (held && (!ui.active() || !inside(p, seals[held.i], held.leash))) resetHold(true);
  }

  function up(p) {
    if (!held) return;
    const { i, start, leash } = held;
    const s = seals[i];
    const valid = ui.active() && inside(p, s, leash) && performance.now() - start >= HOLD_MS;
    resetHold(true);
    if (!valid) return;
    sealed[i] = true;
    count++;
    visible(targets[i], false);
    visible(prints[i], true);
    if (count === seals.length) visible(finish, true);
    if (!ui.reducedMotion() && typeof puffs[i].animate === 'function') {
      puffs[i].animate([
        { opacity: 0, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'translateY(0)', offset: .20 },
        { opacity: 0, transform: 'translateY(-10px)' }
      ], { duration: 570, easing: 'ease-out' });
    }
    ui.step(s.x, s.y, { frequency: s.hz });
  }

  return { total: seals.length, down, move, up, cancel: () => resetHold(true) };
}

// Internal 43 / display 38 — Radio. Keep the receiver's right panel clear;
// the illustration supplies the cabinet, tabletop, rain and left-hand speaker.
function workshopRadio(ui) {
  const OFFSET = { x: 3, y: -1 }; // move all panel artwork and hit areas together
  const PANEL = { x: 482, y: 232, w: 264, h: 186 };
  const TRACK = { min: 503, max: 725, y: 345, hitTop: 307, hitBottom: 366 };
  const DIAL = { x: 614, y: 389, r: 26, hitR: 34, gain: 1.65 };
  const SNAP = 11, DRAG_MIN = 5;
  const INITIAL = '拖动调频旋钮，依次锁定三段电台信号';
  const LOCKED = '信号已锁定，松手后继续调频';
  const stations = [
    { x: 539, tile: 505, light: '#f9c47c', sky: '#67506a', hz: 261.63,
      view: `<circle cx="48" cy="11" r="7.5" fill="#ffbb73"/>
        <path d="M0 28Q15 19 35 26T69 27V43H0Z" fill="#5d828b"/>
        <path d="M0 38Q9 31 26 36T52 43H0Z" fill="#334c59"/>
        <path d="M18 34l1.8-18h6l2.3 18Z" fill="#ffe9c4"/><path d="M19 22h7l.6 5h-8Z" fill="#bc5d51"/>
        <path d="M18 16l5-5 5 5Z" fill="#462c39"/><path d="M24 17l18-5-16 9Z" fill="#ffe8a2" opacity=".72"/>
        <path d="M39 34q5-2 11 0m4-5q3-1 8 0M32 40q6-2 14 0" fill="none" stroke="#d4d6b8" stroke-width="1.3"/>` },
    { x: 614, tile: 581, light: '#d6df9a', sky: '#506669', hz: 329.63,
      view: `<circle cx="50" cy="10" r="7" fill="#f1d3a1"/>
        <path d="M0 36L24 8l20 21L54 17l15 16v10H0Z" fill="#8d9a91"/>
        <path d="M16 17l8-9 9 10-7-2-3 3-2-4-5 2M49 22l5-5 6 7-5-2-3 2Z" fill="#e1ded1"/>
        <path d="M0 36q18-3 35 0 25 3 34-7v14H0Z" fill="#667e68"/>
        <path d="M8 39H1l5-8H3l6-12 6 12h-3l5 8h-7v4H8Zm49 1h-5l4-6h-2l5-9 5 9h-2l4 6h-6v3h-3Z" fill="#294b49"/>
        <path d="M33 38q-7 2-6 5h9q-2-1 4-5Z" fill="#bad2a4"/>` },
    { x: 690, tile: 657, light: '#ffdda0', sky: '#3e476d', hz: 392,
      view: `<path d="M49 5a9 9 0 1 0 11 13A9 9 0 0 1 49 5Z" fill="#ffe7a6"/>
        <path d="M13 9v6m-3-3h6m15-5h.1m6 11h.1m26 6h.1" stroke="#fbebcc" stroke-width="1.25" stroke-linecap="round"/>
        <path d="M0 34l12-7 10 4 19-13 17 17 5-5 6 4v9H0Z" fill="#6f627e"/>
        <path d="M8 43V34l11-7 12 7v9Zm29 0V32l11-8 11 8v11Z" fill="#383047"/>
        <path d="M16 37h5v5h-5Zm27-2h4v5h-4Zm7 0h4v5h-4Z" fill="#ffcf7b"/>` }
  ];
  const { x, y, w, h } = PANEL;
  const root = ui.add(`<g data-workshop="radio" aria-hidden="true" transform="translate(${OFFSET.x} ${OFFSET.y})">
    <rect x="${x}" y="${y + 2}" width="${w}" height="${h}" rx="19" fill="#221c23" opacity=".42"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="19" fill="#51382d" stroke="#281d20" stroke-width="2"/>
    <rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="16" fill="#b08051" stroke="#edbe86" stroke-width="1.15"/>
    <rect x="493" y="243" width="242" height="64" rx="10" fill="#392b2d" stroke="#78533d" stroke-width="2.5"/>
    <rect x="498" y="247" width="232" height="55" rx="7" fill="#231f2b" stroke="#e6b880" stroke-width="1.35"/>
    ${stations.map(s => `<g transform="translate(${s.tile} 253)">
      <rect width="67" height="43" rx="3" fill="${s.sky}"/>
      <svg x="0" y="0" width="67" height="43" viewBox="0 0 67 43" overflow="hidden">${s.view}</svg>
      <rect data-radio-veil width="67" height="43" rx="3" fill="#231f2b" opacity=".8"/>
      <rect data-radio-tile width="67" height="43" rx="3" fill="none" stroke="${s.light}" stroke-width="1.6" opacity=".15"/>
      <g data-radio-check visibility="hidden" transform="translate(57 10)">
        <circle r="6.2" fill="#30242b" stroke="${s.light}" stroke-width="1.25"/>
        <path d="m-2.8 0 1.8 1.9 3.8-3.8" fill="none" stroke="${s.light}" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>`).join('')}
    <path d="M503 249h209l-30 9H502Z" fill="#fff5d9" opacity=".1"/>
    <path d="M498 316H730" stroke="#f3d199" stroke-width="1" opacity=".57"/>
    <g stroke="#634432" stroke-width="1.1" stroke-linecap="round">
      ${Array.from({ length: 33 }, (_, i) => {
        const u = TRACK.min + (TRACK.max - TRACK.min) * i / 32;
        return `<path d="M${u.toFixed(2)} ${i % 4 ? 329 : 325}v${i % 4 ? 4 : 8}"/>`;
      }).join('')}
    </g>
    ${stations.map(s => `<g transform="translate(${s.x} 322)">
      <path data-radio-marker d="M0-5 5 0 0 5-5 0Z" fill="#865c41" stroke="#5b3a2c" stroke-width="1.4"/>
      <path data-radio-arrow d="M-6-12H6L0-6Z" fill="#fff0bd" stroke="#603a2b" stroke-width="1.25" visibility="hidden"/>
    </g>`).join('')}
    <path d="M${TRACK.min} ${TRACK.y + 1}H${TRACK.max}" fill="none" stroke="#ecc28a" stroke-width="13" stroke-linecap="round"/>
    <path d="M${TRACK.min} ${TRACK.y}H${TRACK.max}" fill="none" stroke="#433032" stroke-width="9" stroke-linecap="round"/>
    <path data-radio-fill d="M${TRACK.min} ${TRACK.y}H${TRACK.min}" fill="none" stroke="#f4be77" stroke-width="3" stroke-linecap="round"/>
    <g data-radio-needle>
      <path d="M-6-23 0-30 6-23V6Q0 12-6 6Z" fill="#3a282a" stroke="#442c2b" stroke-width="2"/>
      <path d="M-5-24 0-30 5-24V4Q0 10-5 4Z" fill="#f0b46f" stroke="#6f4536" stroke-width="1.15"/>
      <path d="M0-23V3" stroke="#ffefcd" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="-9" y="-4" width="18" height="11" rx="4.5" fill="#c5804c" stroke="#744a37" stroke-width="1.4"/>
      <path d="M-4-1V4m4-5v5m4-5v5" stroke="#ffe1a7" stroke-width="1.1" stroke-linecap="round"/>
    </g>
    <path d="M499 363H570m87 0h72" stroke="#704c37" stroke-width="1.3" opacity=".6"/>
    <path d="M499 364H570m87 0h72" stroke="#f0c18b" stroke-width="1" opacity=".55"/>
    ${[490, 738].map(sx => [240, 410].map(sy => `<g transform="translate(${sx} ${sy})"><circle r="2.6" fill="#684a3d" stroke="#eab782" stroke-width=".8"/><path d="M-1 1l2-2" stroke="#efc38e" stroke-width=".75"/></g>`).join('')).join('')}
    <g transform="translate(${DIAL.x} ${DIAL.y})">
      <circle cy="2" r="${DIAL.r}" fill="#4c332d" stroke="#79553f" stroke-width="1.8"/>
      <circle r="${DIAL.r - 1}" fill="#473236" stroke="#e0ab72" stroke-width="1.25"/>
      <g data-radio-dial>
        ${Array.from({ length: 24 }, (_, i) => `<path d="M0-23v3" transform="rotate(${i * 15})" stroke="${i % 2 ? '#91674d' : '#dab080'}" stroke-width="1.4" stroke-linecap="round"/>`).join('')}
        <circle r="18.75" fill="#795144" stroke="#30252d" stroke-width="1.4"/>
        <circle r="15.5" fill="#9d6b51" stroke="#ba8661" stroke-width=".9"/>
        <path d="M0-19V-10" stroke="#fff0c4" stroke-width="2.9" stroke-linecap="round"/>
      </g>
      <circle r="3.2" fill="#72483a" stroke="#c08c61" stroke-width="1"/>
      <path d="M-38-3l-4 3 4 3m76-6 4 3-4 3" fill="none" stroke="#fff0c4" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <rect x="508" y="373" width="55" height="32" rx="8" fill="#604135" stroke="#cf9d6a" stroke-width="1.35"/>
    ${stations.map((s, i) => `<g transform="translate(${520 + i * 15} 390)">
      <circle r="5.5" fill="#33252b" stroke="#bc9067" stroke-width="1.1"/>
      <circle data-radio-lamp r="3.6" fill="${s.light}" opacity=".18"/>
      <circle data-radio-shine cx="-1" cy="-1" r="1.2" fill="#fff8dd" visibility="hidden"/>
    </g>`).join('')}
    <rect x="666" y="373" width="54" height="32" rx="8" fill="#604135" stroke="#cf9d6a" stroke-width="1.35"/>
    ${Array.from({ length: 5 }, (_, i) => `<rect data-radio-bar x="${675 + i * 8}" y="${394 - i * 3}" width="5" height="${5 + i * 3}" rx="1.4" fill="#ffe4ab" opacity=".25"/>`).join('')}
    <g data-radio-finish visibility="hidden">
      <g fill="none" stroke="#ffd5a0" stroke-width="2" stroke-linecap="round">
        <path class="radio-wave" d="M307 298a42 42 0 0 0 0 52m66-52a42 42 0 0 1 0 52"/>
        <path class="radio-wave" style="--beat:.16s" d="M291 284a62 62 0 0 0 0 80m98-80a62 62 0 0 1 0 80" opacity=".59"/>
      </g>
      <g transform="translate(322 325)" fill="#ffe2a0" stroke="#7f594c" stroke-width="1" stroke-linejoin="round">
        <path class="radio-song-note" d="M0 8v-23l25-5v21c0 6-12 8-12 3 0-4 5-6 9-6v-12L3-10V9c0 5-11 8-11 3 0-3 4-5 8-4Z"/>
      </g>
      <g transform="translate(369 283)" fill="#a4eadc" stroke="#466c6d" stroke-width="1" stroke-linejoin="round">
        <path class="radio-song-note" style="--beat:.45s" d="M0 6v-18q7 0 13 8l-10-3V7c0 5-10 7-10 3 0-3 4-5 7-4Z"/>
      </g>
      <path d="M728 371q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6Z" fill="#ffdf9c" stroke="#674134"/>
    </g>
    <g data-radio-glint opacity="0" fill="#fff2c6">
      <path d="M524 366q1 4 5 5-4 1-5 5-1-4-5-5 4-1 5-5ZM698 361q1 3 4 4-3 1-4 4-1-3-4-4 3-1 4-4Z"/>
      <circle cx="547" cy="368" r="1.6"/><circle cx="713" cy="367" r="1.8"/>
    </g>
  </g>`);
  const nodes = name => [...root.querySelectorAll(`[data-radio-${name}]`)];
  const veils = nodes('veil'), tiles = nodes('tile'), checks = nodes('check');
  const markers = nodes('marker'), arrows = nodes('arrow'), lamps = nodes('lamp');
  const shines = nodes('shine'), bars = nodes('bar');
  const [needle] = nodes('needle'), [dial] = nodes('dial'), [fill] = nodes('fill');
  const [finish] = nodes('finish'), [glint] = nodes('glint');
  const clamp = v => Math.max(TRACK.min, Math.min(TRACK.max, v));
  const visible = (el, show) => el.setAttribute('visibility', show ? 'visible' : 'hidden');
  const opacity = (el, value) => el.setAttribute('opacity', value.toFixed(3));
  let tuned = TRACK.min + 7, locked = 0, drag = null;

  function render() {
    const u = (tuned - TRACK.min) / (TRACK.max - TRACK.min);
    const target = stations[locked];
    const signal = target ? Math.max(0, 1 - Math.abs(tuned - target.x) / 59) : 1;
    needle.setAttribute('transform', `translate(${tuned} ${TRACK.y})`);
    dial.setAttribute('transform', `rotate(${(-140 + 280 * u).toFixed(2)})`);
    fill.setAttribute('d', `M${TRACK.min} ${TRACK.y}H${tuned}`);
    stations.forEach((s, i) => {
      const found = i < locked, next = i === locked;
      opacity(veils[i], found ? 0 : next ? .69 - .65 * signal : .83);
      opacity(tiles[i], found ? .96 : next ? .55 + .4 * signal : .16);
      opacity(lamps[i], found ? 1 : next ? .25 + .31 * signal : .15);
      visible(checks[i], found);
      visible(shines[i], found);
      visible(arrows[i], next);
      markers[i].setAttribute('fill', found ? s.light : next ? '#fff0bd' : '#865c41');
      markers[i].setAttribute('stroke-width', next ? '2.2' : '1.4');
    });
    const strength = drag && drag.latched ? 1 : signal;
    bars.forEach((bar, i) => opacity(bar, strength * 5 > i + .12 ? .98 : .23));
    visible(finish, !target);
  }

  function down(p) {
    if (drag || locked === stations.length || !ui.active()) return false;
    const px = p.x - OFFSET.x, py = p.y - OFFSET.y;
    const onTrack = px >= PANEL.x - 5 && px <= PANEL.x + PANEL.w + 5 && py >= TRACK.hitTop && py <= TRACK.hitBottom;
    const onDial = Math.hypot(px - DIAL.x, py - DIAL.y) <= DIAL.hitR;
    if (!onTrack && !onDial) return false;
    const absolute = onTrack && Math.abs(px - tuned) > 19;
    drag = { startX: px, lastX: px, origin: tuned, previous: absolute ? clamp(px) : tuned,
      absolute, gain: onTrack ? 1 : DIAL.gain, moving: false, latched: false };
    return true;
  }

  function move(p) {
    if (!drag || !p || !ui.active() || drag.latched) return;
    const px = p.x - OFFSET.x;
    const d = drag, dx = px - d.startX;
    if (px === d.lastX) return;
    d.lastX = px;
    if (!d.moving && Math.abs(dx) < DRAG_MIN) return;
    d.moving = true;
    const next = clamp(d.absolute ? px : d.origin + dx * d.gain);
    const target = stations[locked];
    // A swept interval catches fast/far-apart touch samples. One detent per drag
    // keeps an overshoot from skipping the individual station reveals.
    if (Math.min(d.previous, next) <= target.x + SNAP && Math.max(d.previous, next) >= target.x - SNAP) {
      tuned = target.x;
      d.latched = true;
      locked++;
      render();
      if (locked < stations.length) {
        ui.hint(LOCKED);
      } else {
        if (!ui.reducedMotion() && typeof glint.animate === 'function') {
          glint.animate([{ opacity: 0 }, { opacity: 1, offset: .22 }, { opacity: 0 }], { duration: 640 });
        }
      }
      ui.step(target.x + OFFSET.x, TRACK.y + OFFSET.y, { frequency: target.hz, kind: locked === stations.length ? 'radio' : 'soft' });
    } else {
      tuned = d.previous = next;
      render();
    }
  }

  function cancel() {
    if (!drag) return;
    const { latched } = drag;
    drag = null;
    if (latched && locked < stations.length) {
      render();
      if (ui.active()) ui.hint(INITIAL);
    }
  }

  function up(p) {
    // Pointer-up may provide the first sample inside the detent.
    move(p);
    cancel();
  }

  render();
  return { total: stations.length, down, move, up, cancel };
}

// Workshop Glass — stable ID 44, display 39. Backdrop: pale window (290,70)–(710,465).
// Initial hint: 沿虚线描过花瓣边缘，让彩窗逐片亮起来
function workshopGlass(ui) {
  const cx = 500, cy = 265, tolerance = 19;
  const palette = [
    [160, '#eca750', '#ffe3a2', 523.25], [154, '#e78674', '#ffd4ba', 587.33],
    [153, '#da839e', '#f8cede', 659.25], [153, '#a590cd', '#e5d5fa', 698.46],
    [155, '#7fadd8', '#d1ecfb', 783.99], [153, '#62b8b9', '#c4f3ee', 880],
    [153, '#91bd78', '#e0f3b8', 987.77], [154, '#e3be59', '#fff0ac', 1046.5]
  ];
  const petals = palette.map(([r, color, light, frequency], i) => {
    const angle = i * Math.PI / 4, sin = Math.sin(angle), cos = Math.cos(angle);
    const project = ([x, y]) => ({x: cx + cos*x - sin*y, y: cy + sin*x + cos*y});
    const curves = [
      [[0,-26], [43,-65], [48,-r+26], [0,-r]],
      [[0,-r], [-48,-r+26], [-43,-65], [0,-26]]
    ];
    const points = [{...project(curves[0][0]), s: 0}];
    // The same cubics define the SVG and the arclength hit map. Model-space sampling
    // keeps this independent of SVG layout, scale and browser path measurement.
    for (const curve of curves) {
      for (let j = 1; j <= 48; j++) {
        const t = j/48, u = 1-t, w = [u*u*u, 3*u*u*t, 3*u*t*t, t*t*t];
        const next = project([0, 1].map(axis => curve.reduce((sum, p, k) => sum+w[k]*p[axis], 0)));
        const prev = points[points.length-1];
        next.s = prev.s + Math.hypot(next.x-prev.x, next.y-prev.y);
        points.push(next);
      }
    }
    const length = points[points.length-1].s, count = Math.ceil(length/8), spacing = length/count;
    const dots = Array.from({length: count}, (_, j) => {
      const s = (j+.5)*spacing, k = points.findIndex(p => p.s >= s);
      const a = points[k-1], b = points[k], t = (s-a.s)/(b.s-a.s);
      return [(a.x+t*(b.x-a.x)).toFixed(2), (a.y+t*(b.y-a.y)).toFixed(2)];
    });
    const d = 'M0 -26' + curves.map(c => 'C'+c.slice(1).map(p => p.join(' ')).join(' ')).join('') + 'Z';
    return {r, color, light, frequency, points, length, spacing, dots, d,
      tip: project([0,-r]), center: project([0,-r*.65]), inked: new Uint8Array(count), covered: 0, done: false};
  });
  const root = ui.add(`<g class="wg-vitrail" aria-hidden="true">
    <g class="wg-rays" opacity="0">
      <path d="M426 154L552 113 990 553 751 561Z" fill="#ffdf98" opacity=".13"/>
      <path d="M470 143L496 125 884 560 817 560Z" fill="#fff2bc" opacity=".24"/>
      <path d="M530 157L552 142 958 532 898 526Z" fill="#ffbc92" opacity=".22"/>
      <path d="M388 249L422 208 767 561 693 561Z" fill="#f7acbd" opacity=".18"/>
      <path d="M454 291L487 274 804 562 733 562Z" fill="#a1dfd6" opacity=".2"/>
      <ellipse cx="812" cy="531" rx="119" ry="15" transform="rotate(6 812 531)" fill="#fff1bf" opacity=".19"/>
      <g fill="#fff5d3" opacity=".9"><circle cx="639" cy="347" r="2.2"/><circle cx="669" cy="361" r="1.7"/>
        <circle cx="637" cy="400" r="1.5"/><circle cx="747" cy="448" r="2.4"/><circle cx="785" cy="486" r="1.7"/>
        <circle cx="812" cy="457" r="1.9"/><circle cx="853" cy="510" r="2.2"/></g>
    </g>
    <circle cx="500" cy="265" r="160" fill="#fff1c7" fill-opacity=".12" stroke="#927251" stroke-opacity=".62" stroke-width="2"/>
    <circle cx="500" cy="265" r="152" fill="none" stroke="#ad9066" stroke-opacity=".5" stroke-width="1"/>
    <g class="wg-rosette">
    ${petals.map((petal, i) => {
      const {r, d, color, light, dots} = petal;
      return `<g class="wg-petal">
        <g transform="translate(500 265) rotate(${i*45})">
          <path d="${d}" fill="#fff8df" fill-opacity=".44" stroke="#86694f" stroke-width="1.8"/>
          <path class="wg-color" d="${d}" fill="${color}" opacity="0"/>
          <path d="M0 ${-r+9}C-23 ${-r+28} -33 -83 0 -34C-11 -70 -16 ${-r+31} 0 ${-r+9}Z" fill="#fffbe4" opacity=".41"/>
          <path d="M2 ${-r+23}Q24 ${-r+42} 24 -91M5 -47Q12 -58 15 -64" fill="none" stroke="#fff8db" stroke-width="2" stroke-linecap="round" opacity=".57"/>
          <path class="wg-seam" d="${d}" fill="none" stroke="#8c663e" stroke-width="2" stroke-opacity=".65"/>
          <path class="wg-shine" d="M0 ${-r+24}l1.8 5.2 5.2 1.8 -5.2 1.8 -1.8 5.2 -1.8 -5.2 -5.2 -1.8 5.2 -1.8Z" fill="${light}" opacity="0"/>
          <path d="M59 -126q7 -10 8 -19q-9 4 -16 12l1 6Z" fill="#e7bc72" fill-opacity=".45" stroke="#aa8a60" stroke-width=".9"/>
        </g>
        <g class="wg-dots" fill="#846144" stroke="#fffae7" stroke-width=".75">
          ${dots.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="1.95"/>`).join('')}
        </g>
      </g>`;
    }).join('')}
    <circle cx="500" cy="265" r="23" fill="#faf0ca" stroke="#86694f" stroke-width="2"/>
    <circle class="wg-heart" cx="500" cy="265" r="17" fill="#ffc96c" opacity=".14"/>
    <path d="M500 251Q503 261 514 265Q503 269 500 279Q497 269 486 265Q497 261 500 251Z" fill="#fff0a9" stroke="#ab8153" stroke-width="1.2"/>
    </g>
    <g class="wg-start"><circle r="9" fill="#fff6d4" fill-opacity=".82" stroke="#926339" stroke-width="1.3"/>
      <circle r="3.4" fill="#a86b37"/></g>
    <circle class="wg-contact" r="6" fill="#fff6db" stroke="#89582f" stroke-width="1.75" opacity="0"/>
  </g>`);
  const start = root.querySelector('.wg-start'), contact = root.querySelector('.wg-contact');
  const heart = root.querySelector('.wg-heart'), rays = root.querySelector('.wg-rays'), rosette = root.querySelector('.wg-rosette');
  Array.from(root.querySelectorAll('.wg-petal')).forEach((el, i) => {
    Object.assign(petals[i], {fill: el.querySelector('.wg-color'), seam: el.querySelector('.wg-seam'),
      shine: el.querySelector('.wg-shine'), marks: el.querySelector('.wg-dots').children});
  });
  let done = 0, held = false, pen = null, chosen = null, last = null, guided = false;
  function suggest() {
    const next = petals.find(petal => !petal.done);
    start.setAttribute('opacity', next ? 1 : 0);
    if (next) start.setAttribute('transform', `translate(${next.tip.x} ${next.tip.y})`);
  }
  suggest();
  function near(p, petal) {
    let hit = null, min = tolerance*tolerance;
    for (let i = 1; i < petal.points.length; i++) {
      const a = petal.points[i-1], b = petal.points[i], dx = b.x-a.x, dy = b.y-a.y;
      const t = Math.max(0, Math.min(1, ((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy)));
      const x = a.x+t*dx, y = a.y+t*dy, dist = (p.x-x)**2+(p.y-y)**2;
      if (dist < min) { min = dist; hit = {x, y, dist, s: a.s+t*(b.s-a.s)}; }
    }
    return hit;
  }
  function lightDot(petal, i) {
    if (petal.inked[i]) return;
    petal.inked[i] = 1;
    petal.covered++;
    petal.marks[i].setAttribute('fill', petal.light);
    petal.marks[i].setAttribute('stroke', '#fff8dd');
    petal.marks[i].setAttribute('r', '2.25');
  }
  function finish(petal) {
    petal.done = true;
    petal.fill.setAttribute('opacity', '.92');
    petal.seam.setAttribute('stroke-opacity', '1');
    petal.shine.setAttribute('opacity', '.9');
    // Once enough distinct edge is traced, snap the remaining tiny gaps shut.
    for (let i = 0; i < petal.inked.length; i++) lightDot(petal, i);
    done++;
    chosen = last = null;
    contact.setAttribute('opacity', '0');
    if (done === petals.length) {
      rays.setAttribute('opacity', '1');
      heart.setAttribute('opacity', '1');
      held = false;
    }
    suggest();
    ui.step(petal.center.x, petal.center.y, {frequency: petal.frequency});
  }
  function sample(p, hop) {
    let hit = null;
    if (chosen) hit = near(p, chosen);
    else {
      for (const petal of petals) {
        if (petal.done) continue;
        const candidate = near(p, petal);
        if (candidate && (!hit || candidate.dist < hit.dist)) { hit = candidate; chosen = petal; }
      }
      if (hit && !guided) {
        guided = true;
        ui.hint('按住沿边缘描，松手也会保留进度');
      }
    }
    if (!hit) {
      last = null; // No credit for crossing the middle or leaving the edge.
      contact.setAttribute('opacity', '0');
      return;
    }
    contact.setAttribute('cx', hit.x);
    contact.setAttribute('cy', hit.y);
    contact.setAttribute('opacity', '1');
    const previous = last;
    last = hit.s;
    if (previous === null || !hop) return;
    const {length, spacing, inked} = chosen;
    let delta = hit.s-previous;
    if (delta > length/2) delta -= length;
    else if (delta < -length/2) delta += length;
    if (Math.abs(delta) > 5+2.8*hop) return; // Reject a jump to the opposite edge.
    const a = Math.min(previous, previous+delta), b = Math.max(previous, previous+delta);
    const before = chosen.covered;
    for (let i = Math.ceil(a/spacing-.5); (i+.5)*spacing <= b; i++) {
      lightDot(chosen, (i+inked.length)%inked.length);
    }
    if (chosen.covered === before) return;
    const progress = Math.min(1, chosen.covered/Math.ceil(inked.length*.86));
    chosen.fill.setAttribute('opacity', (.92*progress).toFixed(3));
    heart.setAttribute('opacity', (.14+.86*(done+progress)/petals.length).toFixed(3));
    if (progress === 1) finish(chosen);
  }
  function cancel() {
    held = false;
    pen = chosen = last = null;
    contact.setAttribute('opacity', '0');
  }
  function move(p) {
    if (!held) return;
    if (!ui.active()) { cancel(); return; }
    const from = pen, dx = p.x-from.x, dy = p.y-from.y, distance = Math.hypot(dx, dy);
    pen = p;
    if (!distance) return;
    // Subdivide sparse/coalesced pointer events, but don't connect teleports.
    if (distance > 140) { last = null; sample(p, 0); return; }
    const n = Math.ceil(distance/5);
    for (let i = 1; i <= n && held && ui.active(); i++) {
      sample({x: from.x+dx*i/n, y: from.y+dy*i/n}, distance/n);
    }
  }
  return {
    total: petals.length,
    renderResult(elapsed) {
      // Match HTML's glass-turn CSS: one full clockwise rotation every 20 s.
      // Keep the rays, window frame and before snapshot stationary.
      if(done!==petals.length || ui.reducedMotion()) return;
      const angle=((Math.max(0,elapsed)%20000)/20000)*360;
      rosette.setAttribute('transform', `rotate(${angle} 500 265)`);
    },
    down(p) {
      if (!ui.active() || done === petals.length || p.x < 325 || p.x > 675 || p.y < 88 || p.y > 443) return false;
      cancel(); held = true; pen = p; sample(p, 0);
      return true;
    },
    move,
    up(p) { if (p) move(p); cancel(); },
    cancel
  };
}

// Workshop Chime — stable ID 45, display 40. Backdrop: no painted chime in (250,80)–(750,440).
// Initial hint: 照着亮起的顺序轻点风铃，不用赶时间
function workshopChime(ui) {
  const tubes = [
    [340, 200, 367, 261.63, '#c48b49', '#f4d292'], [420, 203, 350, 293.66, '#c88959', '#f8d39d'],
    [500, 206, 333, 329.63, '#b47a48', '#efc582'], [580, 203, 315, 392, '#d5a05f', '#ffe1a4'],
    [660, 200, 299, 440, '#bf815b', '#f8cfa4']
  ].map(([x, y, bottom, frequency, bronze, shine]) => ({x, y, bottom, frequency, bronze, shine}));
  const phrases = [[1,3,0], [2,4,3,1], [0,2,4,1,3]];
  const total = phrases.reduce((n, phrase) => n+phrase.length, 0);
  const onTrack = '金圈标出下一铃，点回放箭头可重看音序';
  const tryAgain = '没关系，进度还在。试试有金圈的风铃';
  const root = ui.add(`<g class="wc-instrument" aria-hidden="true">
    <g class="wc-finale" opacity="0" fill="#fff0b0">
      <ellipse cx="500" cy="258" rx="213" ry="142" fill="#fbd48e" opacity=".07"/>
      <ellipse cx="500" cy="258" rx="180" ry="125" fill="#ffd99a" opacity=".075"/>
      ${[[291,166,-12],[705,166,11],[305,318,-12],[707,292,15],[387,379,11],[606,365,-9]].map(([x,y,a]) =>
        `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cx="-2" cy="12" rx="6" ry="4" transform="rotate(-15 -2 12)"/>
          <path d="M3 11V-8Q6 -5 12 -3" fill="none" stroke="#fff0b0" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="-12" cy="-6" r="1.65"/></g>`).join('')}
    </g>
    <path d="M500 95L356 131M500 95L644 131" fill="none" stroke="#44313e" stroke-width="3.8"/>
    <path d="M500 94L356 130M500 94L644 130" fill="none" stroke="#c7aa80" stroke-width="1.7"/>
    <path d="M500 93v39" fill="none" stroke="#f5cf93" stroke-opacity=".55" stroke-width="1.8"/>
    <ellipse cx="500" cy="89" rx="8" ry="7" fill="#4a3544" stroke="#d5a56c" stroke-width="3"/>
    <path d="M500 51v32" stroke="#674b56" stroke-width="4" stroke-linecap="round"/>
    <path d="M499 51v30" stroke="#f7d3a0" stroke-width="1.7" stroke-linecap="round"/>
    <g class="wc-sail" style="transform-box:view-box;transform-origin:539px 143px">
      <path d="M539 144v176" fill="none" stroke="#58404d" stroke-width="2.6"/>
      <path d="M539 145v175" fill="none" stroke="#d9ac73" stroke-width="1"/>
      <path d="M539 320v24" stroke="#dda977" stroke-width="1.8"/>
      <ellipse cx="539" cy="316" rx="12.5" ry="7.5" fill="#713f36" stroke="#e4ae69" stroke-width="2"/>
      <path d="M529 315q10 -6 20 0" fill="none" stroke="#f5cc88" stroke-opacity=".8" stroke-width="1.4"/>
      <path d="M539 341c-21 13 -24 39 0 53c24 -14 21 -40 0 -53Z" fill="#a9b4ce" stroke="#493c55" stroke-width="2"/>
      <path d="M539 345c-10 12 -12 29 0 45c12 -16 10 -33 0 -45Z" fill="#e8dceb" opacity=".83"/>
      <path d="M539 354q-11 10 0 15q11 -5 0 -15ZM539 369v10M529 373l10 6 10 -6" fill="none" stroke="#806c98" stroke-width="1.4"/>
      <circle cx="539" cy="346" r="2.1" fill="#594a66"/>
      <path d="M528 357q-5 10 -2 18" fill="none" stroke="#fff4e8" stroke-opacity=".68" stroke-width="1.8" stroke-linecap="round"/>
    </g>
    ${tubes.map(({x,y,bottom,bronze,shine}, i) => `<g class="wc-tube" transform="translate(${x} 0)">
      <rect class="wc-target" x="-27" y="${y-47}" width="54" height="${bottom-y+59}" rx="27" fill="#ffd584" fill-opacity=".19" stroke="#ffe7ab" stroke-opacity=".96" stroke-width="2.5" opacity="0"/>
      <rect class="wc-echo" x="-32" y="${y-52}" width="64" height="${bottom-y+69}" rx="32" fill="#c7e8ff" fill-opacity=".16" stroke="#d6ecff" stroke-width="2" stroke-dasharray="3 5" opacity="0"/>
      <ellipse class="wc-miss" cy="${y-24}" rx="21" ry="18" fill="#c4add8" fill-opacity=".35" stroke="#e9dcf5" stroke-width="1.8" opacity="0"/>
      <g class="wc-swing" style="transform-box:view-box;transform-origin:0px 143px">
        <path d="M0 143v${y-143}" fill="none" stroke="#482f43" stroke-width="3"/>
        <path d="M0 143v${y-143}" fill="none" stroke="#e2bc8c" stroke-width="1.3"/>
        <path d="M-19 ${y}Q0 ${y-7} 19 ${y}V${bottom}Q0 ${bottom+10} -19 ${bottom}Z" fill="${bronze}" stroke="#503443" stroke-width="2"/>
        <path d="M-14 ${y+1}V${bottom-1}Q-10 ${bottom+1} -6 ${bottom+1}V${y-1}Z" fill="${shine}"/>
        <path d="M-10 ${y+10}V${bottom-13}" fill="none" stroke="#ffedd0" stroke-width="1.9" stroke-linecap="round" opacity=".74"/>
        <path d="M12 ${y-1}V${bottom+1}l6 -2V${y+1}Z" fill="#6c4142" opacity=".48"/>
        <ellipse cy="${y}" rx="19" ry="5.5" fill="${shine}" stroke="#714d48" stroke-width="1.3"/>
        <ellipse cy="${y}" rx="6.4" ry="2.3" fill="#5e4041"/>
        <path d="M0 ${y-8}v9" fill="none" stroke="#e9c78e" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M-18 ${y+13}Q0 ${y+20} 18 ${y+13}M-18 ${y+17}Q0 ${y+24} 18 ${y+17}M-18 ${bottom-14}Q0 ${bottom-7} 18 ${bottom-14}" fill="none" stroke="#745043" stroke-opacity=".62" stroke-width="1.3"/>
        <path d="M0 ${y+37}l4 5 -4 5 -4 -5Z" fill="${shine}" stroke="#83564e" stroke-width="1"/>
        <ellipse cy="${bottom}" rx="18" ry="5.6" fill="#6c4846" stroke="${shine}" stroke-width="1.9"/>
        <ellipse cy="${bottom}" rx="12.5" ry="2.9" fill="#403143"/>
        <circle cy="${y-24}" r="12.2" fill="#3c344f" stroke="${shine}" stroke-width="1.6"/>
        <text y="${y-19}" text-anchor="middle" fill="#fff0d4" font-family="sans-serif" font-size="15" font-weight="700">${i+1}</text>
      </g>
    </g>`).join('')}
    <path d="M301 135Q500 103 699 135L699 143Q500 176 301 143Z" fill="#543847" stroke="#382c3b" stroke-width="2.4"/>
    <path d="M301 135Q500 103 699 135Q500 169 301 135Z" fill="#a57255" stroke="#d3a270" stroke-width="2"/>
    <path d="M316 135Q500 109 684 135Q500 158 316 135Z" fill="#885546" stroke="#70463f" stroke-width="1.3"/>
    <path d="M331 137Q424 150 487 143M669 137Q576 150 513 143M365 132Q421 123 486 128M635 132Q579 123 514 128" fill="none" stroke="#e7b37e" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>
    <path d="M500 124q-4 7 -14 12q10 0 14 7q4 -7 14 -7q-10 -5 -14 -12Z" fill="#e5b87f" stroke="#6e473f" stroke-width="1.2"/>
    ${tubes.map(({x}) => `<circle cx="${x}" cy="${138+Math.round(10*(1-((x-500)/200)**2))}" r="3.1" fill="#65444b" stroke="#e2b17b" stroke-width="1.1"/>`).join('')}
    <g class="wc-score">
      <rect x="274" y="398" width="452" height="42" rx="21" fill="#2c273f" fill-opacity=".9" stroke="#af91aa" stroke-width="1.2"/>
      <path d="M379 406v26m264 -26v26" fill="none" stroke="#aa90a9" stroke-opacity=".52"/>
      ${[308,331,354].map(x => `<path class="wc-round" d="M${x} 412l7 7 -7 7 -7 -7Z" stroke="#dac5db" stroke-width="1.3"/>`).join('')}
      ${Array.from({length: 5}, (_,i) => `<g class="wc-token" transform="translate(${511+40*(i-2)} 419)">
        <circle r="13.7" stroke-width="1.4"/><circle class="wc-token-echo" r="16.8" fill="none" stroke="#d6ecff" stroke-width="1.8" opacity="0"/>
        <text y="5" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="700"></text>
      </g>`).join('')}
      <g class="wc-replay" transform="translate(687 419)">
        <rect x="-26" y="-14" width="52" height="28" rx="14" fill="#655376" stroke="#cbb6cf" stroke-width="1.2"/>
        <path d="M-7 -5a8 8 0 1 1 -1 9M-8 -10v6h6" fill="none" stroke="#fff1d7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>
  </g>`);
  const rounds = root.querySelectorAll('.wc-round');
  const tokens = Array.from(root.querySelectorAll('.wc-token'), el => ({el,
    disk: el.querySelector('circle'), text: el.querySelector('text'), echo: el.querySelector('.wc-token-echo')}));
  const finale = root.querySelector('.wc-finale'), replay = root.querySelector('.wc-replay');
  const sail = root.querySelector('.wc-sail');
  Array.from(root.querySelectorAll('.wc-tube')).forEach((el, i) => {
    Object.assign(tubes[i], {target: el.querySelector('.wc-target'), echo: el.querySelector('.wc-echo'),
      miss: el.querySelector('.wc-miss'), swing: el.querySelector('.wc-swing')});
  });
  let round = 0, next = 0, echo = -1, wrong = -1, timer = null, finished = false;
  const swings = new Map();
  function sway(el, angle, duration, delay = 0) {
    if (!ui.active() || ui.reducedMotion() || !el.animate) return;
    swings.get(el)?.cancel();
    swings.set(el, el.animate([0, angle, -angle*.65, angle*.34, -angle*.12, 0].map(a => ({
      transform: `rotate(${a}deg)`, easing: 'ease-in-out'
    })), {duration, delay}));
  }
  function draw() {
    const phrase = phrases[round];
    tubes.forEach((tube, i) => {
      tube.target.setAttribute('opacity', finished ? '.57' : +(i === phrase[next]));
      tube.echo.setAttribute('opacity', +(i === phrase[echo]));
      tube.miss.setAttribute('opacity', +(i === wrong));
    });
    rounds.forEach((el, i) => el.setAttribute('fill', finished || i < round ? '#e7bc80' : i === round ? '#fff0b8' : '#534760'));
    tokens.forEach(({el, disk, text, echo: ring}, i) => {
      const number = phrase[i], current = i === next, solved = i < next;
      el.setAttribute('opacity', number === undefined ? 0 : 1);
      el.setAttribute('transform', `translate(${511+40*(i-(phrase.length-1)/2)} 419)`);
      disk.setAttribute('fill', current ? '#ffe6a1' : solved ? '#a37857' : '#52455f');
      disk.setAttribute('stroke', current ? '#ffecc1' : solved ? '#e6b879' : '#a38aa8');
      text.setAttribute('fill', current ? '#463044' : '#fff0dd');
      text.textContent = number === undefined ? '' : String(number+1);
      ring.setAttribute('opacity', +(i === echo));
    });
    replay.setAttribute('opacity', finished ? '.34' : timer !== null || echo >= 0 ? '1' : '.87');
    finale.setAttribute('opacity', finished ? '1' : '0');
  }
  function stopEcho() {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    echo = -1;
  }
  function playEcho(delay = 0) {
    stopEcho();
    const phrase = phrases[round];
    const light = i => {
      if (!ui.active() || finished) { stopEcho(); draw(); return; }
      if (i === phrase.length) { stopEcho(); draw(); return; }
      echo = i;
      const tube = tubes[phrase[i]];
      ui.note(tube.frequency, .2);
      sway(tube.swing, i%2 ? -2 : 2, 470);
      draw();
      if (ui.active()) timer = setTimeout(() => { timer = null; light(i+1); }, 600);
    };
    if (!ui.active() || finished) return;
    if (delay) timer = setTimeout(() => { timer = null; light(0); }, delay);
    else light(0);
  }
  draw(); // Fully readable before snapshot; replay is optional, even for the first phrase.
  return {
    total,
    down(p) {
      if (!ui.active() || finished) return false;
      if (p.x >= 654 && p.x <= 725 && p.y >= 395 && p.y <= 442) {
        wrong = -1;
        ui.hint(onTrack);
        playEcho();
        return false;
      }
      const index = tubes.findIndex(tube => Math.abs(p.x-tube.x) <= 36 && p.y >= 150 && p.y <= tube.bottom+19);
      if (index < 0) return false;
      stopEcho();
      const tube = tubes[index];
      if (index !== phrases[round][next]) {
        wrong = index;
        draw();
        ui.hint(tryAgain);
        ui.note(tube.frequency, .09);
        return false;
      }
      wrong = -1;
      next++;
      const advance = next === phrases[round].length && round < phrases.length-1;
      finished = next === phrases[round].length && !advance;
      if (advance) { round++; next = 0; }
      draw();
      if (finished) {
        // Finite, non-scripted settle; the notes and all five halos also read in a static snapshot.
        tubes.forEach(({swing}, i) => sway(swing, (i%2 ? -1 : 1)*(3+i*.42), 2000+i*105, i*32));
        sway(sail, -6, 2500);
      } else {
        sway(tube.swing, index%2 ? -3 : 3, 600);
        ui.hint(onTrack);
      }
      // The host may clone/display the result or cancel inputs inside step().
      ui.step(tube.x, (tube.y+tube.bottom)/2, {frequency: tube.frequency});
      if (advance && ui.active()) playEcho(410);
      return false;
    },
    cancel() {
      stopEcho();
      if (!finished) {
        swings.forEach(animation => animation.cancel());
        swings.clear();
        wrong = -1;
        draw();
      }
    }
  };
}

module.exports=[workshopRabbit,workshopSquirrel,workshopWax,workshopRadio,workshopGlass,workshopChime];
