// ------------------------------------------------------------
// 1) Mise à jour automatique de l'année dans le footer.
// ------------------------------------------------------------
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// ------------------------------------------------------------
// 2) Menu mobile : ouverture/fermeture et fermeture au clic.
//    On vérifie d'abord que les éléments existent, sinon on évite
//    les erreurs sur les pages où ils ne sont pas présents.
// ------------------------------------------------------------
const menuBtn = document.getElementById("menuBtn");
const navlinks = document.getElementById("navlinks");

if (menuBtn && navlinks) {
  menuBtn.addEventListener("click", () => {
    const open = navlinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });

  navlinks.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      navlinks.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    })
  );
}

// ------------------------------------------------------------
// 3) Animation au scroll : ajoute la classe is-visible aux blocs
//    qui entrent dans la zone visible.
// ------------------------------------------------------------
const revealEls = document.querySelectorAll(".reveal, .reveal-hero");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

// ------------------------------------------------------------
// 4) Effet 3D sur la photo de profil : on calcule la position de
//    la souris par rapport au conteneur pour simuler une rotation.
// ------------------------------------------------------------
const frame = document.getElementById("photoFrame");
const photoWrap = frame ? frame.closest(".hero-photo") : null;

if (photoWrap && frame) {
  photoWrap.addEventListener("mousemove", (e) => {
    const r = photoWrap.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    frame.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.03)`;
  });

  photoWrap.addEventListener("mouseleave", () => {
    frame.style.transform = "rotateY(0) rotateX(0) scale(1)";
  });
}

// ------------------------------------------------------------
// 5) Copie rapide d'un texte dans le presse-papier.
//    On garde un fallback pour les navigateurs qui ne supportent pas
//    l'API clipboard ou qui ne sont pas en contexte sécurisé.
// ------------------------------------------------------------
function copyToClipboard(text, toastId) {
  const toast = document.getElementById(toastId);

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text)
      .then(() => {
        if (toast) {
          toast.style.opacity = "1";
          setTimeout(() => {
            toast.style.opacity = "0";
          }, 2000);
        }
      })
      .catch(() => {
        fallbackCopy(text, toast);
      });
    return;
  }

  fallbackCopy(text, toast);
}

function fallbackCopy(text, toast) {
  const tempInput = document.createElement("textarea");
  tempInput.value = text;
  tempInput.setAttribute("readonly", "");
  tempInput.style.position = "fixed";
  tempInput.style.left = "-9999px";
  document.body.appendChild(tempInput);
  tempInput.select();
  document.execCommand("copy");
  document.body.removeChild(tempInput);

  if (toast) {
    toast.style.opacity = "1";
    setTimeout(() => {
      toast.style.opacity = "0";
    }, 2000);
  }
}

// ------------------------------------------------------------
// 6) Envoi du formulaire de contact vers Formspree.
//    On montre un état "Envoi..." pendant la requête, puis un
//    message de succès ou d'erreur selon la réponse.
// ------------------------------------------------------------
const FORM_ENDPOINT = "https://formspree.io/f/xjykvwpo";

const form = document.getElementById("contactForm");
const submitBtn = document.getElementById("submitBtn");
const formMsg = document.getElementById("formMsg");

if (form && submitBtn && formMsg) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    submitBtn.disabled = true;
    submitBtn.textContent = "Envoi...";
    formMsg.textContent = "";
    formMsg.className = "form-msg";

    const data = new FormData(form);

    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        body: data,
        headers: {
          Accept: "application/json"
        }
      });

      if (res.ok) {
        formMsg.textContent = "Message envoyé avec succès !";
        formMsg.classList.add("ok");
        form.reset();
      } else {
        throw new Error("Erreur Formspree");
      }
    } catch (err) {
      formMsg.textContent = "Erreur lors de l'envoi. Réessayez.";
      formMsg.classList.add("err");
      console.error(err);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Envoyer le message";
    }
  });
}