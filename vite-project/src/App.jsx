import { useState } from 'react';

import './App.css'
import calendar from './assets/calendar.svg'
import star from './assets/star.svg'
import user from './assets/users.svg'
import chart from './assets/chart.svg'
import code from './assets/code.svg'
import flame from './assets/flame.svg'
import trophy from './assets/trophy.svg'
import sparkle from './assets/sparkle.svg'
import document from './assets/document.svg'
import DonutCharts from "./charts"
import LangCharts from "./piechart"
import Activitymap from "./ActivityHeatmap.jsx";
import AreaChartGitHub from "./Areachart.jsx";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import ReviewPage from "./Reviewpage";





function HomePage() {
  const [githubData, setGithubData] = useState(null);
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [totalStars, setTotalStars] = useState(0);
  const [review, setReview] = useState("");
  const [profileScore, setProfileScore] = useState(0);
  const [languageData, setLanguageData] = useState({});
  const [topRepos, setTopRepos] = useState([]);
 
  const navigate = useNavigate();


  const fetchGithub = async (e) => {
    e.preventDefault();

    if (!username.trim()) {
        setError("Please enter a GitHub username.");
        return;
    }

    setLoading(true);
    setError("");

    try {
        const response = await fetch("/review", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username.trim()
            })
        });

        const data = await response.json();
        setLanguageData(data.languages);
        setProfileScore(data.profile_score);
        console.log("PROFILE SCORE FROM API:", data.profile_score);
        setTopRepos(data.top_repos || []);
        console.log("FULL BACKEND DATA:", data);
        console.log("TOP REPOS:", data.top_repos);
        console.log("ALL KEYS:", Object.keys(data));


        if (!response.ok || data.error) {

          throw new Error(data.error || "Failed to fetch profile");
        
        }

        setGithubData(data.profile);

        setTotalStars(data.total_stars);
        setReview(data.review);
      
      } catch (err) {
        setError(err.message);
        setGithubData(null);
        setReview("");
    } finally {
        setLoading(false);
    }
};


 

  return (
    <>
    
 
    <div className="top">
      <span className="g">GitHub</span>
      <span className="r">Reviewer</span>
         <div className="form">
          
            <form onSubmit={fetchGithub} className="github-search">
            <input
            type="text"
            placeholder="Enter GitHub username..."
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            />
            
    <span className="butt">
      <button type="submit" disabled={loading}>
        {loading ? "Analyzing..." : "Review Profile"}
    </button>

    {error && <p className="error">{error}</p>}


    </span>
    
</form>

    </div>
      
      </div>

    <div className="bar">
       
        
      <span className="w">Welcome back,</span>
      <span className="n">
          <h1>whatever you're</h1>
      </span>
      <span className="s">Let's Explore your Profile how you're doing!</span>
    
        </div>

    <div className="stats">
      

    <div className="repos">
      
       <span className="cal">
        
        <img src={calendar} alt="" />
       </span>
      
  <h3 className="t">Total Repositories</h3>
  <div className="tro">
    <h2>{githubData?.public_repos ?? 0}</h2>
  </div>
       

  </div>

    <div className="stars">
      <span className="st">
        <img src={star} alt="" />
      </span>
      <h3 className="star">Total Stars</h3>
      <div className="stop">
        <h2>{totalStars}</h2>
      </div>
    </div>

    <div className="follow">
      <span className="fol">
        <img src={user} alt="" />
      </span>
      <h3 className="f">Total Followers</h3>
      <div className="shape">
         <h2>{githubData?.followers ?? 0}</h2>

      </div>
           
          

    </div>
    <div className="following">
      <span className="foll">
        <img src={user} alt="" />
      </span>
      <h3 className="fo">Total Following</h3>
      <div className="suuuu">
        <h2>{githubData?.following ?? 0}</h2>

      </div>
       
  
    </div>

     
 

    <div className="profiles">
      <h3 className="profile">Profile Score</h3>
       <DonutCharts score={profileScore} />
    </div>
    </div>


    <div className="statss">
      <div className="contri">
        <span className="co">
          <img src={chart} alt="" />
        </span>
        <h3 className="con">Contribution Activity</h3>
        <AreaChartGitHub username={username} />
      </div>
      <div className="lang">
        <span className="langu">
          <img src={code} alt="" />
        </span>
        <h3 className="lan">Language Breakdown</h3>
        <LangCharts languages={languageData} />
      </div>
      <div className="heat">
        <span className="hm">
          <img src={flame} alt="" />
        </span>
        <h3 className="map">Activity HeatMap</h3>
        <Activitymap username={githubData?.login} />
      </div>
      
    </div>
    <div className="statsss">
      <div className="tooo">
        <span className="tr">
          <img src={trophy} alt="" />
        </span>
        <h3 className="repo">Top Repositories</h3>



  <div className="repo-row">
          
  {topRepos.slice(0, 3).map((repo) => (
    <div className="repo-card" key={repo.id}>
      <div className="repo-info">
        <span className="repo-name">{repo.name}</span>
        <span className="repo-stars">⭐ {repo.stargazers_count}</span>
      </div>

      <a
        href={repo.html_url}
        target="_blank"
        rel="noopener noreferrer"
        className="repo-btn"
      >
        View
        
      </a>
      

    </div>
  ))}
      </div>
       </div> 
      
      <div className="AI">
        <span className="air">
          <img src={sparkle} alt="" />
        </span>
        
        <h3 className="review">AI Review</h3>
        
         
        <span className="cc">
          <img src={document} alt="" />
        </span>

       
           <span className="ur">
          <button
          
            onClick={() => navigate("/review", { state: { review } })}
          >
            Get Detail Analysis
          </button>
          </span>

          <span className="any">
          <h3>Your Profile Looks Excellent!</h3>
       
            
          </span>
          <span className="every">
           <p>Click the button below to get the Detail<br />
            Analysis of your profile.</p>
           
          </span>
        
         
      </div>
    </div>
  
        </>
  );
}

function App() {
  return (
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/review" element={<ReviewPage />} />
          </Routes>
        </BrowserRouter>
  );
}

export default App;

