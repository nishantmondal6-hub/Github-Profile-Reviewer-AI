import React from 'react';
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
import back from './assets/barback.jpeg'
import DonutCharts from "./charts"
import LangCharts from "./piechart"
import Activitymap from "./ActivityHeatmap.jsx";
import AreaChartGitHub from "./Areachart.jsx";




function App() {
  const [githubData, setGithubData] = useState(null);
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [totalStars, setTotalStars] = useState(0);

  const fetchGithub = async (e) => {
    e.preventDefault();

    if (!username.trim()) {
        setError("Please enter a GitHub username.");
        return;
    }

    setLoading(true);
    setError("");

    try {
        const response = await fetch("http://127.0.0.1:8000/review", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username.trim()
            })
        });

        const data = await response.json();


        if (!response.ok || data.error) {
            throw new Error(data.error || "Failed to fetch profile");
        }

        setGithubData(data.profile);

        setTotalStars(data.total_stars);

        console.log("GitHub Profile:", data.profile);

    } catch (err) {
        setError(err.message);
        setGithubData(null);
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
        
        <img src={calendar}></img>
       </span>
      
  <h3 className="t">Total Repositories</h3>
  <div className="tro">
    <h2>{githubData?.public_repos ?? 0}</h2>
  </div>
       

  </div>

    <div className="stars">
      <span className="st">
        <img src={star}></img>
      </span>
      <h3 className="star">Total Stars</h3>
      <div className="stop">
        <h2>{totalStars}</h2>
      </div>
    </div>

    <div className="follow">
      <span className="fol">
        <img src={user}></img>
      </span>
      <h3 className="f">Total Followers</h3>
      <div className="shape">
         <h2>{githubData?.followers ?? 0}</h2>

      </div>
           
          

    </div>
    <div className="following">
      <span className="foll">
        <img src={user}></img>
      </span>
      <h3 className="fo">Total Following</h3>
      <div className="suuuu">
        <h2>{githubData?.following ?? 0}</h2>

      </div>
       
  
    </div>

     
 

    <div className="profiles">
      <h3 className="profile">Profile Score</h3>
       <DonutCharts />
    </div>
    </div>


    <div className="statss">
      <div className="contri">
        <span className="co">
          <img src={chart}></img>
        </span>
        <h3 className="con">Contribution Activity</h3>
        <AreaChartGitHub username={username} />
      </div>
      <div className="lang">
        <span className="langu">
          <img src={code}></img>
        </span>
        <h3 className="lan">Language Breakdown</h3>
        <LangCharts />
      </div>
      <div className="heat">
        <span className="hm">
          <img src={flame}></img>
        </span>
        <h3 className="map">Activity HeatMap</h3>
        <Activitymap username={githubData?.login} />
      </div>
      
    </div>
    <div className="statsss">
      <div className="tooo">
        <span className="tr">
          <img src={trophy}></img>
        </span>
        <h3 className="repo">Top Repositories</h3>
      </div>
      <div className="AI">
        <span className="air">
          <img src={sparkle}></img>
        </span>
        
        <h3 className="review">AI Review</h3>
      </div>
    </div>
    </>
  )
}

export default App;

