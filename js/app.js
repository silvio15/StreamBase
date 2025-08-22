const BASE_URL = "https://api.themoviedb.org/3/";
const IMG_BASE = "https://image.tmdb.org/t/p/w200";
const API_KEY = "9c2c03c730366cd8d23029ef8e41c377";
const lang = "hr-HR";
const options = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization:
      "Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI5YzJjMDNjNzMwMzY2Y2Q4ZDIzMDI5ZWY4ZTQxYzM3NyIsIm5iZiI6MTc0Nzc3MzA5Ny4xNjksInN1YiI6IjY4MmNlNmE5ZTZhOTMxYWYzNzllM2ZlYSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ._oFZ0H2q_B-5yPEoWv2S0BqaKXf6E5oo3dtX_wDKecE",
  },
};

//******************      DOHVAĆANJE PODATAKA     ******************************************

// DOHVAĆANJE NAJNOVIJIH FILMOVA I SERIJA
async function fetchLatestMoviesAndTV() {
  const today = new Date().toISOString().split("T")[0];
  //mediatype
  try {
    const [moviesRes, tvRes] = await Promise.all([
      fetch(`${BASE_URL}movie/now_playing?language=hr-HR&page=1`, options),
      fetch(
        `${BASE_URL}discover/tv?api_key=${API_KEY}&language=hr-HR&sort_by=first_air_date.desc&first_air_date.lte=2025-05-24&include_adult=false`,
        options
      ),
    ]);

    const moviesData = await moviesRes.json();
    const tvData = await tvRes.json();
    console.log("Najnoviji filmovi:", moviesData.results);
    console.log("Najnoviji serije:", tvData);

    // Dodaj media_type polje svakom objektu
    const moviesWithType = moviesData.results.map((movie) => ({
      ...movie,
      media_type: "movie",
    }));

    const tvWithType = tvData.results.map((tvShow) => ({
      ...tvShow,
      media_type: "tv",
    }));

    //dodati vrstu media (film ili serija)
    // Spoji rezultate i sortiraj po datumu (release_date ili first_air_date)
    const combined = [...moviesWithType, ...tvWithType].sort((a, b) => {
      const dateA = new Date(a.release_date || a.first_air_date);
      const dateB = new Date(b.release_date || b.first_air_date);
      return dateB - dateA;
    });

    console.log("Najnoviji filmovi i serije:", combined);
    renderCardGridElement("#latest-tv-movies-card-grid", combined);
  } catch (error) {
    console.error("Greška pri dohvaćanju podataka:", error);
  }
}

// DOHVAĆANJE ŽANROVA
async function fetchMovieGenreList() {
  //dohvatit ćemo sve žanrove, i za fillmove i serije, u json smo stavili boolean polja za serije i filmove, po tome ćemo gledati gdje ćemo ih prikazati
  try {
    const response = await fetch(
      BASE_URL + "genre/movie/list?api_key=${apiKey}&language=${lang}",
      options
    );
    const data = await response.json();
    console.log(" Filmski žanrovi: ", data.genres);
    findDropdownElement(".dropdown-genres-content", data.genres);
  } catch (error) {
    console.error("Greška pri dohvaćanju filmova:", error);
  }
}

//DOHVAĆANJE POPULARNIH FILMOVA I SERIJA
async function fetchTrendingAllList() {
  try {
    const response = await fetch(
      "https://api.themoviedb.org/3/trending/all/week?language=${lang}",
      options
    );
    const data = await response.json();
    console.log("Trending all: ", data);
    renderCardGridElement("#all-trending-card-grid", data.results);
  } catch (error) {
    console.error("Greška pri dohvaćanju filmova:", error);
  }
}

//DOHVAĆANJEPOPULARNIH FILMOVA
async function fetchTrendingMoviesList(page) {
  page = page ? page : 1;
  try {
    const response = await fetch(
      BASE_URL + `movie/popular?api_key=${API_KEY}&language=hr-HR&page=${page}`
    );
    const data = await response.json();

    // Dodaj media_type polje svakom objektu
    const moviesWithType = data.results.map((movie) => ({
      ...movie,
      media_type: "movie",
    }));

    console.log("Popularni filmovi: ", moviesWithType);
    renderCardGridElement("#popular-movies-card-grid", moviesWithType);
  } catch (error) {
    console.error("Greška pri dohvaćanju filmova:", error);
  }
}

//DOHVAĆANJE POPULARNIH SERIJA
async function fetchTrendingTvSeriesList(page) {
  page = page ? page : 1;

  try {
    const response = await fetch(
      BASE_URL + `tv/popular?api_key=${API_KEY}&language=hr-HR&page=${page}`
    );
    const data = await response.json();
    const seriesWithType = data.results.map((movie) => ({
      ...movie,
      media_type: "tv",
    }));

    console.log("Popularne Tv serije: ", seriesWithType);
    renderCardGridElement("#popular-tv-series-card-grid", seriesWithType);
  } catch (error) {
    console.error("Greška pri dohvaćanju serija:", error);
  }
}

//POPUNJAVANJE HTML elemenata
function findDropdownElement(element, dataElements) {
  var dropdowns = document.querySelectorAll(element);
  dropdowns.forEach((dropdown) => {
    dataElements.forEach((dataElement) => {
      var dropdownRow =
        '<a href="#" data-value="${year}">' + dataElement.name + "</a>";
      dropdown.insertAdjacentHTML("beforeend", dropdownRow);
    });
  });
}

// pronalazak kartičnog grida i popunjavanje karticama
function renderCardGridElement(selector, dataElements) {
  const cardGrid = document.querySelector(selector);
  if (!cardGrid) {
    console.warn("Element nije pronađen:", selector);
    return;
  }

  cardGrid.innerHTML = "";

  dataElements.forEach((dataElement) => {
    const posterPath = dataElement.poster_path;
    const imageUrl = posterPath
      ? `https://image.tmdb.org/t/p/w200${posterPath}`
      : "https://via.placeholder.com/200x300?text=Nema+slike";

    const title = dataElement.title || dataElement.name || "Bez naslova";
    const mediaType = dataElement.media_type || "nepoznato";
    const rating =
      dataElement.vote_average != null
        ? dataElement.vote_average.toFixed(1)
        : "N/A";

    const cardHTML = `<a href="details.html?id=${dataElement.id}&type=${mediaType}" class="card-link">
    <article class="card" data-id="${dataElement.id}" data-type="${mediaType}">
      <div class="card-img-wrapper">
        <img class="card-img" src="${imageUrl}" alt="${title}">
        <span class="card-img-category">${mediaType}</span>
        <span class="card-img-rating">${rating}</span>
        <span class="card-img-play-btn"><i class="fa-solid fa-circle-play"></i></span>
      </div>
      <div class="card-content">
        <h5>${title}</h5>
      </div>
    </article>
  </a>`;

    cardGrid.insertAdjacentHTML("beforeend", cardHTML);
  });
}

function findCardTagsElement(element, dataElements) {
  var cardTags = document.querySelectorAll(element);
}

//DOHVAĆANJE SVIH SERIJA I PAGINACIJA ISTIH
function fetchAllSeries(page = 1) {
  const url = `https://api.themoviedb.org/3/discover/tv?api_key=${API_KEY}&language=hr-HR&sort_by=popularity.desc&page=${page}`;
  const paginationContainer = document.getElementById("series-pagination");
  const totalPagesInfo = document.getElementById("series-total-pages-info");

  fetch(url)
    .then((res) => res.json())
    .then((data) => {
      totalPages = data.total_pages;
      currentPage = data.page;

      const seriesWithType = data.results.map((tv) => ({
        ...tv,
        media_type: "tv",
      }));

      renderCardGridElement("#all-tv-series-card-grid", seriesWithType);
      renderPagination(currentPage, totalPages, paginationContainer);
      totalPagesInfo.textContent = `Stranica ${currentPage} od ${totalPages}`;
    })
    .catch((err) => {
      console.error("Greška pri dohvaćanju serija:", err);
    });
}

//DOHVAĆANJE SVIH SERIJA I PAGINACIJA ISTIH
function fetchAllMovies(page = 1) {
  const url = `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}&language=hr-HR&sort_by=popularity.desc&page=${page}`;
  const paginationContainer = document.getElementById("movies-pagination");
  const totalPagesInfo = document.getElementById("movies-total-pages-info");

  fetch(url)
    .then((res) => res.json())
    .then((data) => {
      totalPages = data.total_pages;
      currentPage = data.page;
      // Dodaj media_type polje svakom objektu
      const moviesWithType = data.results.map((movie) => ({
        ...movie,
        media_type: "movie",
      }));

      renderCardGridElement("#all-movies-card-grid", moviesWithType);
      renderPagination(currentPage, totalPages, paginationContainer);
      totalPagesInfo.textContent = `Stranica ${currentPage} od ${totalPages}`;
    })
    .catch((err) => {
      console.error("Greška pri dohvaćanju serija:", err);
    });
}

function renderPagination(current, total, paginationContainer) {
  if (paginationContainer != null) {
    paginationContainer.innerHTML = "";
  }

  const maxVisible = 5;
  let startPage = Math.max(1, current - Math.floor(maxVisible / 2));
  let endPage = startPage + maxVisible - 1;
  if (endPage > total) {
    endPage = total;
    startPage = Math.max(1, endPage - maxVisible + 1);
  }

  // Prethodna
  const prevBtn = document.createElement("button");
  prevBtn.textContent = "⟨ Prethodna";
  prevBtn.disabled = current === 1;
  prevBtn.onclick = () =>
    paginationContainer.id.includes("series")
      ? fetchAllSeries(current - 1)
      : fetchAllMovies(current - 1);
  paginationContainer.appendChild(prevBtn);

  // Brojevi stranica
  for (let i = startPage; i <= endPage; i++) {
    const btn = document.createElement("button");
    btn.textContent = i;
    if (i === current) btn.classList.add("active");
    btn.onclick = () =>
      paginationContainer.id.includes("series")
        ? fetchAllSeries(i)
        : fetchAllMovies(i);
    paginationContainer.appendChild(btn);
  }

  // Sljedeća
  const nextBtn = document.createElement("button");
  nextBtn.textContent = "Sljedeća ⟩";
  nextBtn.disabled = current === total;
  nextBtn.onclick = () =>
    paginationContainer.id.includes("series")
      ? fetchAllSeries(current + 1)
      : fetchAllMovies(current + 1);
  paginationContainer.appendChild(nextBtn);
}

// Funkcija: Dohvati detalje (film/serija)
async function fetchDetails(id, type) {
  const res = await fetch(
    `https://api.themoviedb.org/3/${type}/${id}?api_key=${API_KEY}&language=hr`
  );
  if (!res.ok) throw new Error("Ne mogu dohvatiti detalje.");
  return await res.json();
}

// Funkcija: Dohvati trailer (YouTube ključ)
async function fetchTrailerUrl(id, type) {
  const res = await fetch(
    `https://api.themoviedb.org/3/${type}/${id}/videos?api_key=${API_KEY}&language=hr`
  );
  if (!res.ok) return null;

  const data = await res.json();
  const trailer = data.results.find(
    (video) => video.site === "YouTube" && video.type === "Trailer"
  );
  return trailer ? `https://www.youtube.com/embed/${trailer.key}` : null;
}

// Funkcija: Prikaži detalje i trailer
function showDetails(details, trailerUrl) {
  const title = details.title || details.name || "Bez naslova";
  const overview = details.overview || "Opis nije dostupan.";
  const poster = details.poster_path
    ? `https://image.tmdb.org/t/p/w300${details.poster_path}`
    : "https://via.placeholder.com/300x450?text=Nema+slike";

  detailsContainer.innerHTML = `
    <div class="details-card">
      <img src="${poster}" alt="${title}" style="float:left; margin-right:20px;">
      <h2>${title}</h2>
      <p>${overview}</p>
      ${
        trailerUrl
          ? `<iframe width="560" height="315" src="${trailerUrl}" frameborder="0" allowfullscreen></iframe>`
          : "<p>Nema dostupnog trailera.</p>"
      }
    </div>
  `;
}

fetchMovieGenreList();
fetchTrendingAllList();
fetchLatestMoviesAndTV();
fetchTrendingMoviesList();
fetchTrendingTvSeriesList();
fetchAllSeries();
fetchAllMovies();
