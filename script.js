const tz = "America/New_York";
const meetingWeekday = 3;
const meetingHour = 10;
const meetingMinute = 30;

const units = {
  days: document.querySelector("[data-unit='days']"),
  hours: document.querySelector("[data-unit='hours']"),
  minutes: document.querySelector("[data-unit='minutes']"),
  seconds: document.querySelector("[data-unit='seconds']"),
};

const subtitleEl = document.querySelector('.subtitle');
const defaultSubtitle = "until next Wednesday's sync with Andrew & Rajeev";

const weekdayMap = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function getTimeZoneParts(date, timeZone) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  return formatter.formatToParts(date).reduce((acc, part) => {
    if (part.type !== "literal") {
      acc[part.type] = Number(part.value);
    }
    return acc;
  }, {});
}

function getWeekdayIndex(date, timeZone) {
  const day = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
  }).format(date);
  return weekdayMap[day];
}

function zonedTimeToUtc(components, timeZone) {
  const utcGuess = new Date(
    Date.UTC(
      components.year,
      components.month - 1,
      components.day,
      components.hour,
      components.minute,
      components.second
    )
  );

  const tzParts = getTimeZoneParts(utcGuess, timeZone);
  const tzAsUtc = Date.UTC(
    tzParts.year,
    tzParts.month - 1,
    tzParts.day,
    tzParts.hour,
    tzParts.minute,
    tzParts.second
  );

  const offset = tzAsUtc - utcGuess.getTime();
  return new Date(
    Date.UTC(
      components.year,
      components.month - 1,
      components.day,
      components.hour,
      components.minute,
      components.second
    ) - offset
  );
}

function getNextMeetingUtc(now) {
  const nowParts = getTimeZoneParts(now, tz);
  const nowWeekday = getWeekdayIndex(now, tz);

  let daysUntil = (meetingWeekday - nowWeekday + 7) % 7;
  const pastMeetingTime =
    nowParts.hour > meetingHour ||
    (nowParts.hour === meetingHour && nowParts.minute >= meetingMinute);

  if (daysUntil === 0 && pastMeetingTime) {
    daysUntil = 7;
  }

  const base = new Date(
    Date.UTC(nowParts.year, nowParts.month - 1, nowParts.day, 12)
  );
  base.setUTCDate(base.getUTCDate() + daysUntil);

  const targetParts = getTimeZoneParts(base, tz);
  return zonedTimeToUtc(
    {
      year: targetParts.year,
      month: targetParts.month,
      day: targetParts.day,
      hour: meetingHour,
      minute: meetingMinute,
      second: 0,
    },
    tz
  );
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function updateCountdown() {
  const now = new Date();
  const nowParts = getTimeZoneParts(now, tz);
  const nowWeekday = getWeekdayIndex(now, tz);
  const inMeeting =
    nowWeekday === meetingWeekday &&
    (nowParts.hour > meetingHour ||
      (nowParts.hour === meetingHour && nowParts.minute >= meetingMinute)) &&
    (nowParts.hour < 11 || (nowParts.hour === 11 && nowParts.minute === 0));

  let diff = 0;

  if (inMeeting) {
    const endUtc = zonedTimeToUtc(
      {
        year: nowParts.year,
        month: nowParts.month,
        day: nowParts.day,
        hour: 11,
        minute: 0,
        second: 0,
      },
      tz
    );
    diff = endUtc.getTime() - now.getTime();
    if (subtitleEl) {
      subtitleEl.textContent = "Sync in progress — ending in";
    }
  } else {
    const target = getNextMeetingUtc(now);
    diff = target.getTime() - now.getTime();
    if (subtitleEl) {
      subtitleEl.textContent = defaultSubtitle;
    }
  }

  if (diff < 0) {
    diff = 0;
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  units.days.textContent = pad(days);
  units.hours.textContent = pad(hours);
  units.minutes.textContent = pad(minutes);
  units.seconds.textContent = pad(seconds);
}

updateCountdown();
setInterval(updateCountdown, 1000);

const ragdollCanvas = document.getElementById("ragdoll");

if (window.Matter && ragdollCanvas) {
  const {
    Engine,
    Render,
    Runner,
    Bodies,
    Body,
    Constraint,
    Composite,
    Events,
    Mouse,
    MouseConstraint,
  } = Matter;

  const engine = Engine.create();
  engine.world.gravity.y = 1.05;

  const render = Render.create({
    canvas: ragdollCanvas,
    engine,
    options: {
      background: "transparent",
      wireframes: false,
      showConstraints: false,
      showAngleIndicator: false,
    },
  });

  const runner = Runner.create();
  Runner.run(runner, engine);
  Render.run(render);

  const assets = {
    head: "assets/andrew_0001_andrew1.png",
    hair: "assets/andrew_0000_andrew2.png",
    torso: "assets/andrew_0014_body.png",
    leftUpperArm: "assets/andrew_0005_leftarm1.png",
    leftLowerArm: "assets/andrew_0004_leftarm2.png",
    leftHand: "assets/andrew_0003_lefthand.png",
    rightUpperArm: "assets/andrew_0013_rightarm1.png",
    rightLowerArm: "assets/andrew_0012_rightarm2.png",
    rightHand: "assets/andrew_0002_righthand.png",
    leftUpperLeg: "assets/andrew_0008_leftleg1.png",
    leftLowerLeg: "assets/andrew_0007_leftleg2.png",
    leftFoot: "assets/andrew_0009_leftfoot.png",
    rightUpperLeg: "assets/andrew_0011_rightleg1.png",
    rightLowerLeg: "assets/andrew_0010_rightleg2.png",
    rightFoot: "assets/andrew_0006_rightfoot.png",
  };

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function createPart(img, x, y, scale, options = {}) {
    const width = img.width * scale;
    const height = img.height * scale;
    return Bodies.rectangle(x, y, width, height, {
      ...options,
      render: {
        sprite: {
          texture: img.src,
          xScale: scale,
          yScale: scale,
        },
      },
    });
  }

  function connect(a, b, pointA, pointB, stiffness = 0.6, length = 0) {
    return Constraint.create({
      bodyA: a,
      bodyB: b,
      pointA,
      pointB,
      stiffness,
      length,
      render: { visible: false },
    });
  }

  function buildRagdoll(images) {
    const width = render.options.width;
    const height = render.options.height;
    const centerX = width * 0.55;
    const centerY = height * 0.6;

    const targetHeight = Math.min(height * 0.45, 420);
    const baseScale = Math.min(
      Math.max(targetHeight / images.torso.height, 1.6),
      2.6
    );
    const scale = baseScale * 0.5;

    const group = Body.nextGroup(true);
    const common = {
      collisionFilter: { group },
      friction: 0.9,
      frictionAir: 0.02,
    };

    const torso = createPart(images.torso, centerX, centerY, scale, {
      ...common,
      density: 0.003,
    });
    Body.setInertia(torso, Infinity);
    Body.setAngle(torso, 0);

    const hairY = centerY - images.torso.height * scale * 0.58;
    const headY = hairY - images.hair.height * scale * 0.85 - images.head.height * scale * 0.32;

    const head = createPart(
      images.head,
      centerX,
      headY,
      scale,
      { ...common, density: 0.002 }
    );
    Body.setInertia(head, Infinity);

    const hair = createPart(
      images.hair,
      centerX,
      hairY,
      scale,
      { ...common, density: 0.001 }
    );
    Body.setInertia(hair, Infinity);

    const leftUpperArm = createPart(
      images.leftUpperArm,
      centerX - images.torso.width * scale * 0.52,
      centerY - images.torso.height * scale * 0.15,
      scale,
      common
    );
    const leftLowerArm = createPart(
      images.leftLowerArm,
      leftUpperArm.position.x,
      leftUpperArm.position.y + images.leftUpperArm.height * scale * 0.6,
      scale,
      common
    );
    const leftHand = createPart(
      images.leftHand,
      leftLowerArm.position.x,
      leftLowerArm.position.y + images.leftLowerArm.height * scale * 0.55,
      scale,
      common
    );

    const rightUpperArm = createPart(
      images.rightUpperArm,
      centerX + images.torso.width * scale * 0.52,
      centerY - images.torso.height * scale * 0.15,
      scale,
      common
    );
    const rightLowerArm = createPart(
      images.rightLowerArm,
      rightUpperArm.position.x,
      rightUpperArm.position.y + images.rightUpperArm.height * scale * 0.6,
      scale,
      common
    );
    const rightHand = createPart(
      images.rightHand,
      rightLowerArm.position.x,
      rightLowerArm.position.y + images.rightLowerArm.height * scale * 0.55,
      scale,
      common
    );

    const leftUpperLeg = createPart(
      images.leftUpperLeg,
      centerX - images.torso.width * scale * 0.24,
      centerY + images.torso.height * scale * 0.55,
      scale,
      common
    );
    const leftLowerLeg = createPart(
      images.leftLowerLeg,
      leftUpperLeg.position.x,
      leftUpperLeg.position.y + images.leftUpperLeg.height * scale * 0.7,
      scale,
      common
    );
    const leftFoot = createPart(
      images.leftFoot,
      leftLowerLeg.position.x,
      leftLowerLeg.position.y + images.leftLowerLeg.height * scale * 0.6,
      scale,
      common
    );

    const rightUpperLeg = createPart(
      images.rightUpperLeg,
      centerX + images.torso.width * scale * 0.24,
      centerY + images.torso.height * scale * 0.55,
      scale,
      common
    );
    const rightLowerLeg = createPart(
      images.rightLowerLeg,
      rightUpperLeg.position.x,
      rightUpperLeg.position.y + images.rightUpperLeg.height * scale * 0.7,
      scale,
      common
    );
    const rightFoot = createPart(
      images.rightFoot,
      rightLowerLeg.position.x,
      rightLowerLeg.position.y + images.rightLowerLeg.height * scale * 0.6,
      scale,
      common
    );

    Body.setAngle(leftUpperLeg, 0.12);
    Body.setAngle(rightUpperLeg, -0.12);
    Body.setAngle(leftLowerLeg, 0.18);
    Body.setAngle(rightLowerLeg, -0.18);

    const mouthOpenLength = images.head.height * scale * 0.22;
    const hairConstraint = connect(
      head,
      hair,
      { x: 0, y: head.bounds.max.y - head.position.y - 8 },
      { x: 0, y: -hair.bounds.max.y + hair.position.y + 8 },
      0.4,
      0
    );

    const constraints = [
      connect(
        torso,
        head,
        { x: 0, y: -torso.bounds.max.y + torso.position.y + 10 },
        { x: 0, y: head.bounds.max.y - head.position.y - 12 },
        0.95
      ),
      hairConstraint,

      connect(
        torso,
        leftUpperArm,
        {
          x: -torso.bounds.max.x + torso.position.x + 14,
          y: -torso.bounds.max.y + torso.position.y + 22,
        },
        { x: 0, y: -leftUpperArm.bounds.max.y + leftUpperArm.position.y + 10 }
      ),
      connect(
        leftUpperArm,
        leftLowerArm,
        { x: 0, y: leftUpperArm.bounds.max.y - leftUpperArm.position.y - 8 },
        { x: 0, y: -leftLowerArm.bounds.max.y + leftLowerArm.position.y + 8 }
      ),
      connect(
        leftLowerArm,
        leftHand,
        { x: 0, y: leftLowerArm.bounds.max.y - leftLowerArm.position.y - 8 },
        { x: 0, y: -leftHand.bounds.max.y + leftHand.position.y + 6 }
      ),

      connect(
        torso,
        rightUpperArm,
        {
          x: torso.bounds.max.x - torso.position.x - 14,
          y: -torso.bounds.max.y + torso.position.y + 22,
        },
        {
          x: 0,
          y: -rightUpperArm.bounds.max.y + rightUpperArm.position.y + 10,
        }
      ),
      connect(
        rightUpperArm,
        rightLowerArm,
        { x: 0, y: rightUpperArm.bounds.max.y - rightUpperArm.position.y - 8 },
        { x: 0, y: -rightLowerArm.bounds.max.y + rightLowerArm.position.y + 8 }
      ),
      connect(
        rightLowerArm,
        rightHand,
        { x: 0, y: rightLowerArm.bounds.max.y - rightLowerArm.position.y - 8 },
        { x: 0, y: -rightHand.bounds.max.y + rightHand.position.y + 6 }
      ),

      connect(
        torso,
        leftUpperLeg,
        {
          x: -torso.bounds.max.x + torso.position.x + 24,
          y: torso.bounds.max.y - torso.position.y - 10,
        },
        { x: 0, y: -leftUpperLeg.bounds.max.y + leftUpperLeg.position.y + 10 }
      ),
      connect(
        leftUpperLeg,
        leftLowerLeg,
        { x: 0, y: leftUpperLeg.bounds.max.y - leftUpperLeg.position.y - 8 },
        { x: 0, y: -leftLowerLeg.bounds.max.y + leftLowerLeg.position.y + 8 }
      ),
      connect(
        leftLowerLeg,
        leftFoot,
        { x: 0, y: leftLowerLeg.bounds.max.y - leftLowerLeg.position.y - 8 },
        { x: 0, y: -leftFoot.bounds.max.y + leftFoot.position.y + 6 }
      ),

      connect(
        torso,
        rightUpperLeg,
        {
          x: torso.bounds.max.x - torso.position.x - 24,
          y: torso.bounds.max.y - torso.position.y - 10,
        },
        {
          x: 0,
          y: -rightUpperLeg.bounds.max.y + rightUpperLeg.position.y + 10,
        }
      ),
      connect(
        rightUpperLeg,
        rightLowerLeg,
        { x: 0, y: rightUpperLeg.bounds.max.y - rightUpperLeg.position.y - 8 },
        {
          x: 0,
          y: -rightLowerLeg.bounds.max.y + rightLowerLeg.position.y + 8,
        }
      ),
      connect(
        rightLowerLeg,
        rightFoot,
        { x: 0, y: rightLowerLeg.bounds.max.y - rightLowerLeg.position.y - 8 },
        { x: 0, y: -rightFoot.bounds.max.y + rightFoot.position.y + 6 }
      ),
    ];

    Composite.add(engine.world, [
      torso,
      head,
      leftUpperArm,
      leftLowerArm,
      leftHand,
      rightUpperArm,
      rightLowerArm,
      rightHand,
      leftUpperLeg,
      leftLowerLeg,
      leftFoot,
      rightUpperLeg,
      rightLowerLeg,
      rightFoot,
      hair,
      ...constraints,
    ]);

    return {
      torso,
      head,
      hair,
      hairConstraint,
      mouthOpenLength,
      leftUpperArm,
      rightUpperArm,
      leftLowerArm,
      rightLowerArm,
      leftHand,
      rightHand,
      leftUpperLeg,
      rightUpperLeg,
      leftLowerLeg,
      rightLowerLeg,
      leftFoot,
      rightFoot,
      walkDirection: 1,
      nextJumpAt: 0,
    };
  }

  let mouse = null;
  let ragdoll = null;
  const walkArea = { minX: 0, maxX: 0 };

  const boundaries = {
    ground: null,
    left: null,
    right: null,
    ceiling: null,
  };

  function setBounds() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const pixelRatio = window.devicePixelRatio || 1;

    render.canvas.width = width * pixelRatio;
    render.canvas.height = height * pixelRatio;
    render.canvas.style.width = `${width}px`;
    render.canvas.style.height = `${height}px`;
    render.options.width = width;
    render.options.height = height;
    render.options.pixelRatio = pixelRatio;
    if (mouse) {
      mouse.pixelRatio = pixelRatio;
    }

    walkArea.minX = width * 0.25;
    walkArea.maxX = width * 0.8;

    const thickness = 120;
    const ground =
      boundaries.ground || Bodies.rectangle(0, 0, 1, 1, { isStatic: true });
    const ceiling =
      boundaries.ceiling || Bodies.rectangle(0, 0, 1, 1, { isStatic: true });
    const left =
      boundaries.left || Bodies.rectangle(0, 0, 1, 1, { isStatic: true });
    const right =
      boundaries.right || Bodies.rectangle(0, 0, 1, 1, { isStatic: true });

    Body.setPosition(ground, { x: width / 2, y: height + thickness / 2 - 10 });
    Body.setPosition(ceiling, { x: width / 2, y: -thickness / 2 });
    Body.setPosition(left, { x: -thickness / 2, y: height / 2 });
    Body.setPosition(right, { x: width + thickness / 2, y: height / 2 });

    Body.setVertices(
      ground,
      Bodies.rectangle(0, 0, width + thickness * 2, thickness).vertices
    );
    Body.setVertices(
      ceiling,
      Bodies.rectangle(0, 0, width + thickness * 2, thickness).vertices
    );
    Body.setVertices(
      left,
      Bodies.rectangle(0, 0, thickness, height + thickness * 2).vertices
    );
    Body.setVertices(
      right,
      Bodies.rectangle(0, 0, thickness, height + thickness * 2).vertices
    );

    if (!boundaries.ground) {
      boundaries.ground = ground;
      boundaries.ceiling = ceiling;
      boundaries.left = left;
      boundaries.right = right;
      Composite.add(engine.world, [ground, ceiling, left, right]);
    }
  }

  function applyIdleWalk() {
    if (!ragdoll || (mouse && mouseConstraint.body)) {
      return;
    }

    const time = engine.timing.timestamp * 0.001;
    const angle = ragdoll.torso.angle;
    Body.setAngularVelocity(ragdoll.torso, -angle * 0.2);
    const stride = Math.sin(time * 3.2);
    const counter = Math.sin(time * 3.2 + Math.PI);

    Body.setAngularVelocity(ragdoll.leftUpperLeg, 0.02 * stride);
    Body.setAngularVelocity(ragdoll.rightUpperLeg, 0.02 * counter);
    Body.setAngularVelocity(ragdoll.leftLowerLeg, 0.025 * counter);
    Body.setAngularVelocity(ragdoll.rightLowerLeg, 0.025 * stride);

    Body.setAngularVelocity(ragdoll.leftUpperArm, -0.02 * stride);
    Body.setAngularVelocity(ragdoll.rightUpperArm, -0.02 * counter);

    if (ragdoll.torso.position.x > walkArea.maxX) {
      ragdoll.walkDirection = -1;
    } else if (ragdoll.torso.position.x < walkArea.minX) {
      ragdoll.walkDirection = 1;
    }

    const walkForce = 0.00035 * ragdoll.walkDirection;
    Body.applyForce(ragdoll.torso, ragdoll.torso.position, {
      x: walkForce,
      y: 0,
    });

    if (time > ragdoll.nextJumpAt) {
      const hop = -0.012 * ragdoll.torso.mass;
      const nudge = 0.004 * (Math.random() - 0.5);
      Body.applyForce(ragdoll.torso, ragdoll.torso.position, {
        x: nudge,
        y: hop,
      });
      ragdoll.nextJumpAt = time + 1.4 + Math.random() * 2.4;
    }
  }

  setBounds();
  window.addEventListener("resize", () => {
    setBounds();
  });

  mouse = Mouse.create(render.canvas);
  mouse.pixelRatio = render.options.pixelRatio;
  const mouseConstraint = MouseConstraint.create(engine, {
    mouse,
    constraint: {
      stiffness: 0.12,
      damping: 0.2,
      angularStiffness: 0.1,
      render: { visible: false },
    },
  });
  Composite.add(engine.world, mouseConstraint);
  render.mouse = mouse;

  Events.on(mouseConstraint, "startdrag", () => {
    if (ragdoll && ragdoll.hairConstraint) {
      ragdoll.hairConstraint.length = ragdoll.mouthOpenLength;
    }
  });

  Events.on(mouseConstraint, "enddrag", () => {
    if (ragdoll && ragdoll.hairConstraint) {
      ragdoll.hairConstraint.length = 0;
    }
  });

  Events.on(engine, "beforeUpdate", applyIdleWalk);

  Promise.all(
    Object.entries(assets).map(([key, src]) =>
      loadImage(src).then((img) => [key, img])
    )
  )
    .then((entries) => {
      const images = Object.fromEntries(entries);
      ragdoll = buildRagdoll(images);
    })
    .catch(() => {
      // If assets fail to load, leave the canvas empty.
    });
}
