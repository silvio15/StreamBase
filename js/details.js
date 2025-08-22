const API_KEY = "9c2c03c730366cd8d23029ef8e41c377"; // zamijeni svojim

const params = new URLSearchParams(window.location.search);
const id = params.get("id");
const type = params.get("type") || "movie";

const detailsContainer = document.getElementById("detailsContainer");

if (!id) {
  detailsContainer.textContent = "ID nije pronađen u URL-u.";
} else {
  fetchDetailsAndRender(id, type);
}

async function fetchDetailsAndRender(id, type) {
  try {
    const [details, trailerUrl, cast] = await Promise.all([
      fetchDetails(id, type),
      fetchTrailerUrl(id, type),
      fetchCast(id, type)
    ]);

    getRecommendedMovies(id, type);
    // Glavne uloge (prvih 4 glumaca)
    const mainCast = cast.cast
      .slice(0, 4)
      .map((actor) => actor.name)
      .join(", ");

    // Redatelj (filtriraj crew po job === 'Director')
    const director =
      cast.crew.find((person) => person.job === "Director")?.name ||
      "Nepoznato";

    console.log(details);
    console.log(trailerUrl);
    console.log(mainCast);
    console.log(director);

    renderDetails(details, trailerUrl, mainCast, director);
  } catch (err) {
    detailsContainer.textContent = "Greška pri dohvaćanju podataka.";
    console.error(err);
  }
}

async function fetchDetails(id, type) {
  const res = await fetch(
    `https://api.themoviedb.org/3/${type}/${id}?api_key=${API_KEY}&language=hr`
  );
  if (!res.ok) throw new Error("Ne mogu dohvatiti detalje.");
  return await res.json();
}

async function fetchTrailerUrl(id, type) {
  const res = await fetch(
    `https://api.themoviedb.org/3/${type}/${id}/videos?api_key=${API_KEY}&language=hr`
  );
  const data = await res.json();
  const trailer = data.results.find(
    (video) => video.site === "YouTube" && video.type === "Trailer"
  );
  return trailer ? `https://www.youtube.com/embed/${trailer.key}` : null;
}

async function fetchCast(id, type = "movie") {
  const url = `https://api.themoviedb.org/3/${type}/${id}/credits?api_key=${API_KEY}&language=hr`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Greška pri dohvaćanju glumačke postave.");
    const data = await res.json();

    // data.cast sadrži niz glumaca
    return data; // svaki glumac ima id, name, character, profile_path...
  } catch (err) {
    console.error(err);
    return [];
  }
}

async function getRecommendedMovies(id, type) {
  const url = `https://api.themoviedb.org/3/${type}/${id}/recommendations?api_key=${API_KEY}&language=hr`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    const carousel = document.getElementById("recommended-carousel");
    carousel.innerHTML = ""; // očisti prethodne preporuke

    data.results.slice(0, 20).forEach((movie) => {
      if (!movie.poster_path) return; // preskoči ako nema postera

      const img = document.createElement("img");
      img.src = `https://image.tmdb.org/t/p/w200${movie.poster_path}`;
      img.alt = movie.title || movie.name || "Bez naslova";
      img.title = movie.title || movie.name || "Bez naslova";
      img.classList.add("carousel-item");

      carousel.appendChild(img);
    });

    setupCarousel(carousel);
  } catch (error) {
    console.error("Greška pri dohvaćanju preporučenih filmova:", error);
  }
}

function setupCarousel(track) {
  const prevBtn = document.querySelector(".carousel-btn.prev");
  const nextBtn = document.querySelector(".carousel-btn.next");

  const scrollStep = 200;

  nextBtn.onclick = () => {
    const maxScrollLeft = track.scrollWidth - track.clientWidth;

    if (track.scrollLeft >= maxScrollLeft - scrollStep) {
      // Ako je blizu kraja, vrati na početak
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      track.scrollBy({ left: scrollStep, behavior: "smooth" });
    }
  };

  prevBtn.onclick = () => {
    if (track.scrollLeft <= scrollStep) {
      // Ako je blizu početka, idi na kraj
      const maxScrollLeft = track.scrollWidth - track.clientWidth;
      track.scrollTo({ left: maxScrollLeft, behavior: "smooth" });
    } else {
      track.scrollBy({ left: -scrollStep, behavior: "smooth" });
    }
  };
}

function renderDetails(details, trailerUrl, mainCast, director) {
  console.log(details);
  const title = details.title || details.name || "Bez naslova";
  const overview = details.overview || "Opis nije dostupan.";
  const poster = details.poster_path
    ? `https://image.tmdb.org/t/p/w300${details.poster_path}`
    : "https://via.placeholder.com/300x450?text=Nema+slike";

  var releaseDate = details.release_date
    ? details.release_date
    : details.first_air_date;
  var releaseYear = releaseDate.substring(0, 4);
  var runtime = details.runtime ? details.runtime : details.episode_run_time;

  detailsContainer.innerHTML = `
<section class="movie-hero">
    <div class="overlay">
      <div class="movie-info">
        <h1 id="movie-title">${title}</h1>
        <p><span id="rating">⭐ 8.5</span> | <span id="duration">⏱ ${runtime} min</span> | <span id="genres">🎭 Drama, Triler</span></p>
        <p id="short-description">${overview}</p>
      </div>
    </div>
    <img src="${poster}" alt="Poster filma" class="background-img"/>
  </section>

  <main class="movie-details">
    <div class="details-left">
      <h2>Detalji</h2>
      <ul>
        <li><strong>Originalni naziv:</strong> <span id="original-title">${
          details.original_title
        }</span></li>
        <li><strong>Godina:</strong> <span id="year">${releaseYear}</span></li>
        <li><strong>Redatelj:</strong> <span id="director">${director}</span></li>
        <li><strong>Glavne uloge:</strong> <span id="cast"> ${mainCast}</span></li>
        <li><strong>Trajanje:</strong> <span id="runtime">${runtime} min</span></li>
        <li><strong>Država:</strong> <span id="country">${
          details.origin_country
        }</span></li>
        <li><strong>Datum izlaska:</strong> <span id="release-date">${releaseDate}</span></li>
      </ul>
    </div>

    <div class="details-right">
      <h2>Trailer</h2>
      <div class="trailer">
                      ${
                        trailerUrl
                          ? `<iframe width="560" height="315" src="${trailerUrl}" frameborder="0" allowfullscreen></iframe>`
                          : "<p>Nema dostupnog trailera.</p>"
                      }

      </div>
      <h2>Galerija</h2>
      <div class="gallery">
        <img src="slika1.jpg" alt="Scena 1">
        <img src="slika2.jpg" alt="Scena 2">
        <img src="slika3.jpg" alt="Scena 3">
      </div>

      <div class="buttons">
        <a href="https://www.imdb.com/title/tt1375666/" target="_blank" class="btn-imdb">🔗 IMDb</a>
        <button class="btn-favorite">+ Dodaj u favorite</button>
        <button class="btn-watched">✓ Označi kao gledano</button>
        <button class="btn-share">📤 Podijeli</button>
      </div>
    </div>
  </main>

  <!-- DODATNI SADRŽAJ ISPOD -->
  <section class="extra-content">
    <div class="reviews">
      <h2>Korisničke recenzije</h2>
      <div class="review">
        <p><strong>Ivan:</strong> Sjajan film, Nolan opet briljira! 🔥</p>
      </div>
      <div class="review">
        <p><strong>Ana:</strong> Malo kompliciran, ali odlična glumačka postava.</p>
      </div>
    </div>
<div class="recommended-carousel">
  <h2>Preporučeni filmovi</h2>
  <div class="carousel-container">
    <button class="carousel-btn prev">‹</button>
    <div class="carousel-track" id="recommended-carousel">
      <!-- Preporučeni filmovi ovdje ulaze dinamički -->
    </div>
    <button class="carousel-btn next">›</button>
  </div>
</div>  </section>
  `;
}
