import { useEffect, useRef, useState } from "react";
import StarCmp from "./StarCmp";

const tempMovieData = [
  {
    imdbID: "tt1375666",
    Title: "Inception",
    Year: "2010",
    Poster:
      "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg",
  },
  {
    imdbID: "tt0133093",
    Title: "The Matrix",
    Year: "1999",
    Poster:
      "https://m.media-amazon.com/images/M/MV5BNzQzOTk3OTAtNDQ0Zi00ZTVkLWI0MTEtMDllZjNkYzNjNTc4L2ltYWdlXkEyXkFqcGdeQXVyNjU0OTQ0OTY@._V1_SX300.jpg",
  },
  {
    imdbID: "tt6751668",
    Title: "Parasite",
    Year: "2019",
    Poster:
      "https://m.media-amazon.com/images/M/MV5BYWZjMjk3ZTItODQ2ZC00NTY5LWE0ZDYtZTI3MjcwN2Q5NTVkXkEyXkFqcGdeQXVyODk4OTc3MTY@._V1_SX300.jpg",
  },
];

const tempWatchedData = [
  {
    imdbID: "tt1375666",
    Title: "Inception",
    Year: "2010",
    Poster:
      "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg",
    runtime: 148,
    imdbRating: 8.8,
    userRating: 10,
  },
  {
    imdbID: "tt0088763",
    Title: "Back to the Future",
    Year: "1985",
    Poster:
      "https://m.media-amazon.com/images/M/MV5BZmU0M2Y1OGUtZjIxNi00ZjBkLTg1MjgtOWIyNThiZWIwYjRiXkEyXkFqcGdeQXVyMTQxNzMzNDI@._V1_SX300.jpg",
    runtime: 116,
    imdbRating: 8.5,
    userRating: 9,
  },
];

const average = (arr) =>
  arr.reduce((acc, cur, i, arr) => acc + cur / arr.length, 0);

const Key='c127b9d';

export default function App() {
  const [movies, setMovies] = useState([]);
  // const [watched, setWatched] = useState([]);
  // here we declare state in callback function manner.
  const [watched, setWatched] = useState(function(){
    let storedValue=localStorage.getItem("watched");
    return storedValue ? JSON.parse(storedValue) : [];
  });
  const [isLoading,setIsLoading]= useState(false);
  const [error,setError]=useState("");
  const [query, setQuery] = useState("");
  const [selectedMovieId,setSelectedMovieId]=useState(null);

  function handleQuery(value){
    setQuery(value);
  }

  function addWatchMovie(newMovie){
    setWatched((watched)=>[...watched,newMovie]);
  }

  function removeWatchMovie(id){
    setWatched((watched)=>watched.filter(el=>el.imdbID!==id));
  }

  function setSelectedId(value){
    setSelectedMovieId((selectedId)=>selectedId==value ? null : value);
  };

  function closeSelectedMovie(){
    setSelectedMovieId(null);
  }

  useEffect(()=>{
    const controller=new AbortController();
    const signal=controller.signal;
    fetchMovie(signal);
    return function (){
      controller.abort();
      // console.log('cleanup function for m,ovie is calll')
    }
  },[query]);

  async function fetchMovie(signal){
    try{
      setIsLoading(true);
      setError("");
      let data=await fetch(`http://www.omdbapi.com/?apikey=${Key}&s=${query}`,{signal});
      if(!data.ok){
        throw new Error('Something Went wrong');
      };
      let movieData=await data.json();
      console.log(movieData);
      if(movieData.Response==="False"){
        throw new Error('Movie Not Found');
      }
      setMovies(movieData.Search);
    }catch(err){
      if(err.name!=="AbortError")setError(err.message);
    }finally{
      setIsLoading(false);
    }
  }
  return (
    <>
    <Navbar movies={movies} query={query} handleQuery={handleQuery} closeMovie={closeSelectedMovie}/>
    <Main>
      <Box>
        {isLoading && <Loader/>}
        {!isLoading && !error && <MovieList movies={movies} handleMovieSelection={setSelectedId}/>}
        {error && <ErrorCmp error={error}/>}
        {/* <MovieList movies={movies}/> */}
      </Box>

      <Box>
        {selectedMovieId ? <MovieDetails watched={watched} selectedMovieId={selectedMovieId} closeMovie={closeSelectedMovie} addWatchMovie={addWatchMovie} /> : 
        <>
          <MovieStats watched={watched}/>
          <WatchedMoviesList watched={watched} removeWatchMovie={removeWatchMovie}/>
        </>
        }
      </Box>

      {/* alternative way */}

      {/* element prop */}
      {/* <Box element={<MovieList movies={movies}/>}/>
      <Box element={<>
        <MovieStats watched={watched}/>
        <WatchedMoviesList watched={watched}/>
      </>}/> */}
      </Main>
    </>
  );
}

function Loader(){
  return (
    <div className="loader">...Loading</div>
  )
}

function ErrorCmp({error}){
  return(
    <div className="error">⛔️{error}</div>
  )
}

function Navbar({movies,query,handleQuery,closeMovie}){
  const inputEl=useRef();
  useEffect(()=>{
    function callback(e){
      if(e.code=='Enter'){
        if(document.activeElement===inputEl.current){
          handleQuery("");
          closeMovie();
          inputEl.current.focus();
        }
        else{
          inputEl.current.focus();
        }

      }
    }
    console.log('Called')
    document.addEventListener('keydown',callback);
    return function(){
      document.removeEventListener('keydown',callback);
    }
  },[]);
  return (
    <nav className="nav-bar">
        <div className="logo">
          <span role="img">🍿</span>
          <h1>usePopcorn</h1>
        </div>
        <input
          className="search"
          type="text"
          placeholder="Search movies..."
          value={query}
          onChange={(e) => handleQuery(e.target.value)}
          ref={inputEl}
        />
        <p className="num-results">
          Found <strong>{movies.length}</strong> results
        </p>
      </nav>
  )
}

function Main({children}){
  return (
    <main className="main">
        {/*  here we pass component as children like children props */}
        {children}  
        {/* <WatchedMoviesBox /> */}
      </main>
  )
}
function Box({children}){
  const [isOpen, setIsOpen] = useState(true);
  return (
    <div className="box">
          <button
            className="btn-toggle"
            onClick={() => setIsOpen((open) => !open)}
          >
            {isOpen ? "–" : "+"}
          </button>
          {isOpen && (
            // {/*  here we pass component as children like children props */}
            children
          )}
        </div>
  )
}

function MovieList({movies,handleMovieSelection}){
  return (
    <ul className="list list-movies">
      {movies?.map((movie) => (
        <Movies movie={movie} key={movie.imdbID} handleMovieSelection={handleMovieSelection}/>
      ))}
    </ul>
  )
}

function Movies({movie,handleMovieSelection}){
  return (
    <li key={movie.imdbID} onClick={()=>handleMovieSelection(movie.imdbID)}>
      <img src={movie.Poster} alt={`${movie.Title} poster`} />
      <h3>{movie.Title}</h3>
      <div>
        <p>
          <span>🗓</span>
          <span>{movie.Year}</span>
        </p>
      </div>
    </li>
  )
}

// function WatchedMoviesBox(){
//   const [isOpen2, setIsOpen2] = useState(true);
//   const [watched, setWatched] = useState(tempWatchedData);
//   return (
//   <div className="box">
//           <button
//             className="btn-toggle"
//             onClick={() => setIsOpen2((open) => !open)}
//           >
//             {isOpen2 ? "–" : "+"}
//           </button>
//           {isOpen2 && (
//             <>
//               <MovieStats watched={watched}/>
//               <WatchedMoviesList watched={watched}/>
//             </>
//           )}
//   </div>
//   )
// }

function MovieStats({watched}){
  const avgImdbRating = average(watched.map((movie) => movie.imdbRating));
  const avgUserRating = average(watched.map((movie) => movie.userRating));
  const avgRuntime = average(watched.map((movie) => movie.runtime));
  return(
    <div className="summary">
                <h2>Movies you watched</h2>
                <div>
                  <p>
                    <span>#️⃣</span>
                    <span>{watched.length} movies</span>
                  </p>
                  <p>
                    <span>⭐️</span>
                    <span>{avgImdbRating.toFixed(2)}</span>
                  </p>
                  <p>
                    <span>🌟</span>
                    <span>{avgUserRating}</span>
                  </p>
                  <p>
                    <span>⏳</span>
                    <span>{avgRuntime} min</span>
                  </p>
                </div>
              </div>
  )
}


function WatchedMoviesList({watched,removeWatchMovie}){
  // here when component initially render or watched state change then we save that data in localstorage.
  useEffect(function(){
    localStorage.setItem('watched',JSON.stringify(watched));
  },[watched]);

  return (
    <ul className="list">
      {watched.map((movie) => (
        <WatchedMovies movie={movie} key={movie.imdbID} removeWatchMovie={removeWatchMovie}/>
      ))}
    </ul>
  )
}

function WatchedMovies({movie,removeWatchMovie}){
  return (
    <li key={movie.imdbID}>
      <img src={movie.Poster} alt={`${movie.Title} poster`} />
      <h3>{movie.Title}</h3>
      <div>
        <p>
          <span>⭐️</span>
          <span>{movie.imdbRating}</span>
        </p>
        <p>
          <span>🌟</span>
          <span>{movie.userRating}</span>
        </p>
        <p>
          <span>⏳</span>
          <span>{movie.runtime} min</span>
        </p>

        <button className="btn-delete" onClick={()=>{removeWatchMovie(movie.imdbID)}}>X</button>
      </div>
      </li>
  )
}

function MovieDetails({watched,selectedMovieId,closeMovie, addWatchMovie}){
  const [selectedMovie,setSelectedMovie]=useState({});
  const [isLoading,setIsLoading]=useState(false);
  const [userRating,setUserRating]=useState(0);

  // here ref is persist data between rendering a component.
  const countRef=useRef(0);

  useEffect(()=>{
    if(userRating)countRef.current++;
  },[userRating])

  useEffect(()=>{
    fetchMovieDetails();
  }, [selectedMovieId]);

  function addToWatchedList(){
    let newWatchedMovie={
      imdbID:selectedMovie.imdbID,
      Title:selectedMovie.Title,
      Year:selectedMovie.Year,
      Poster:selectedMovie.Poster,
      runtime:Number(selectedMovie.Runtime.split(' ')[0]),
      imdbRating:selectedMovie.imdbRating,
      userRating,
      countRatingDecision:countRef.current,
    };
    addWatchMovie(newWatchedMovie);
    closeMovie()
  }

  // here when component is initial render or re-render then it attach a keydown event to document and when we press esc it execute that callback

  useEffect(()=>{
    console.log('initial call')
    function callback (e){
      if(e.code=='Escape'){
        closeMovie();
      }
    }

    document.addEventListener('keydown',callback);
    return function(){
      document.removeEventListener('keydown',callback);
    }
  },[closeMovie])

  async function fetchMovieDetails(){
    try{
      setIsLoading(true);
      const res=await fetch(`http://www.omdbapi.com/?apikey=${Key}&i=${selectedMovieId}`);
      if(!res.ok){
        throw new Error('Something Went Wrong');
      }
      const detailsData=await res.json();
      setSelectedMovie(detailsData);
    }catch(err){
      console.log(err);
    }
    finally{
      setIsLoading(false);
    }
  }

  useEffect(()=>{
    if(!selectedMovie.Title) return ;
    document.title=`Movie | ${selectedMovie.Title}`;

    return function (){
      document.title='usePopcorn';
      // console.log('cleanup function');
    }
  },[selectedMovie.Title])

  const isWatch=watched.map(el=>el.imdbID).includes(selectedMovieId);
  const alreadyUserRating=watched.find(el=>el.imdbID === selectedMovieId)?.userRating;

  return (
    <div className="details">
      {isLoading ? <Loader/>:
      <>
        <header>
          <button className="btn-back" onClick={closeMovie}>&larr;</button>
          <img src={selectedMovie.Poster}/>
          <div className="details-overview">
            <h2>{selectedMovie.Title}</h2>
            <p>{selectedMovie.Released} &bull; {selectedMovie.Runtime}</p>
            <p>{selectedMovie.Genre}</p>
            <p>⭐<span>{selectedMovie.imdbRating}</span></p>
          </div>
        </header>
        <section>
          {!isWatch ? 
            <>
              <StarCmp maxSize={10} size={24} color="yellow" onSetRating={setUserRating}></StarCmp>
              <button className="btn-add" onClick={addToWatchedList}>+ Add to List</button>
            </>:<p>You rate with movie {alreadyUserRating}</p>
            }
          <p><em>{selectedMovie.Plot}</em></p>
          <p>{selectedMovie.Actors}</p>
          <p>Directed By {selectedMovie.Director}</p>
        </section>
      </>
      }
    </div>
  )
}