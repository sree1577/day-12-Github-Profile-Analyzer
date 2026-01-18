const profileDiv = document.getElementById("profile");
const statsDiv = document.getElementById("stats");
const reposDiv = document.getElementById("repos");

async function analyzeProfile() {
  const username = document.getElementById("usernameInput").value;
  if (!username) return alert("Enter a username");

  profileDiv.innerHTML = "Loading...";
  statsDiv.innerHTML = "";
  reposDiv.innerHTML = "";

  try {
    const userRes = await fetch(`https://api.github.com/users/${username}`);
    const user = await userRes.json();

    const repoRes = await fetch(user.repos_url);
    const repos = await repoRes.json();

    displayProfile(user);
    analyzeRepos(repos);

  } catch (err) {
    profileDiv.innerHTML = "❌ Error fetching data";
  }
}

function displayProfile(user) {
  profileDiv.innerHTML = `
    <div class="card">
      <img src="${user.avatar_url}" width="100" style="border-radius:50%" />
      <h2>${user.name || user.login}</h2>
      <p>${user.bio || "No bio available"}</p>
      <p>Followers: ${user.followers} | Following: ${user.following}</p>
      <p>Public Repos: ${user.public_repos}</p>
    </div>
  `;
}

function analyzeRepos(repos) {
  let totalStars = 0;
  const languages = {};

  repos.forEach(repo => {
    totalStars += repo.stargazers_count;

    if (repo.language) {
      languages[repo.language] = (languages[repo.language] || 0) + 1;
    }
  });

  const sortedLanguages = Object.entries(languages)
    .sort((a, b) => b[1] - a[1]);

  statsDiv.innerHTML = `
    <div class="card">
      <h3>📊 Repository Stats</h3>
      <p>⭐ Total Stars: ${totalStars}</p>
      <p>🧠 Top Languages:</p>
      <ul>
        ${sortedLanguages.map(lang => `<li>${lang[0]} (${lang[1]})</li>`).join("")}
      </ul>
    </div>
  `;

  const topRepos = repos
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 5);

  reposDiv.innerHTML = `
    <div class="card">
      <h3>🔥 Top Repositories</h3>
      ${topRepos.map(repo => `
        <div class="repo">
          <a href="${repo.html_url}" target="_blank">${repo.name}</a>
          ⭐ ${repo.stargazers_count}
        </div>
      `).join("")}
    </div>
  `;
}
