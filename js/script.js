window.addEventListener("load", () => {
  gsap.registerPlugin(ScrollTrigger);

  // 1. Initialize Lenis & Sync with GSAP Ticker
  const lenis = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
  });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // 2. Hero Section Sequential Entrance (Top of page -> runs first)
  const heroSection = document.querySelector("#hero");

  if (heroSection) {
    const heroTl = gsap.timeline({
      defaults: { ease: "power3.out", force3D: true },
    });

    heroTl
      .from(".hero-image", {
        scale: 1.08,
        duration: 1.0,
        ease: "power2.out",
      })
      .from("#hero h1", {
        y: 35,
        opacity: 0,
        duration: 0.7,
      })
      .from("#hero .logo-text div", {
        scale: 0.8,
        opacity: 0,
        duration: 0.5,
      })
      .from("#hero .logo-text p", {
        y: 15,
        opacity: 0,
        stagger: 0.25,
        duration: 0.5,
      })
      .from("#hero .horizontal-line", {
        scaleX: 0,
        transformOrigin: "center center",
        duration: 0.6,
      })
      .from("#hero .sub-heading p", {
        y: 12,
        opacity: 0,
        stagger: 0.25,
        duration: 0.5,
      });
  }

  // 3. About Section Text Reveal (Second in DOM order)
  const aboutElements = document.querySelectorAll("#about h3, #about p");

  if (aboutElements.length) {
    gsap.from(aboutElements, {
      y: 60,
      opacity: 0,
      duration: 0.65,
      stagger: 0.12,
      ease: "power3.out",
      force3D: true,
      scrollTrigger: {
        trigger: "#about",
        start: "top 30%",
        toggleActions: "play none none reverse",
      },
    });
  }

  // 4. Gallery Horizontal Scroll (Third in DOM order)
  const gallerySection = document.querySelector("#gallery");
  const imageWrapper = document.querySelector("#gallery .image-wrapper");

  if (gallerySection && imageWrapper) {
    const getScrollAmount = () => {
      const container = gallerySection.querySelector(".container");
      const padding = parseFloat(getComputedStyle(container).paddingLeft) * 2;
      return -(imageWrapper.scrollWidth - window.innerWidth + padding);
    };

    gsap.to(imageWrapper, {
      x: getScrollAmount,
      ease: "none",
      force3D: true,
      scrollTrigger: {
        trigger: gallerySection,
        start: "top top",
        end: () => `+=${Math.abs(getScrollAmount())}`,
        pin: true,
        anticipatePin: 1, // Prevents 1-frame pin jump
        scrub: true, // Changed from 1 to true so Lenis handles smoothing cleanly
        invalidateOnRefresh: true,
      },
    });
  }

  // 5. Card-by-Card Overlapping Stack (Fourth in DOM order)
  const cards = gsap.utils.toArray(".card");

  cards.forEach((card, index) => {
    gsap.set(card, { zIndex: index + 1, force3D: true });

    if (index < cards.length - 1) {
      const nextCard = cards[index + 1];

      gsap.to(card, {
        scale: 0.85,
        opacity: 0,
        ease: "none",
        force3D: true,
        scrollTrigger: {
          trigger: card,
          start: "top top",
          endTrigger: nextCard,
          end: "top top",
          pin: true,
          pinSpacing: false,
          anticipatePin: 1, // Smooths out pin lock at top of viewport
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    }
  });

  // 6. Social Section Text Reveal (Fifth in DOM order)
  const socialElements = document.querySelectorAll(
    "#social h3, #social h2, #social p",
  );

  if (socialElements.length) {
    gsap.from(socialElements, {
      y: 60,
      opacity: 0,
      duration: 0.65, // Fixed duplicate stagger typo
      stagger: 0.12,
      ease: "power3.out",
      force3D: true,
      scrollTrigger: {
        trigger: "#social",
        start: "top 30%",
        toggleActions: "play none none reverse",
      },
    });
  }

  // 7. Always-Visible Custom Cursor Follower
  const cursor = document.querySelector(".custom-cursor");

  if (cursor) {
    gsap.set(cursor, { xPercent: -50, yPercent: -50, force3D: true });

    const xTo = gsap.quickTo(cursor, "x", { duration: 0.2, ease: "power3" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.2, ease: "power3" });

    let isVisible = false;

    window.addEventListener("mousemove", (e) => {
      if (!isVisible) {
        gsap.to(cursor, { opacity: 1, duration: 0.2, overwrite: "auto" });
        isVisible = true;
      }
      xTo(e.clientX);
      yTo(e.clientY);
    });

    document.addEventListener("mouseleave", () => {
      gsap.to(cursor, { opacity: 0, duration: 0.2, overwrite: "auto" });
      isVisible = false;
    });
  }

  // 8. Recalculate all positions after every trigger is registered in DOM order
  ScrollTrigger.refresh();
});
