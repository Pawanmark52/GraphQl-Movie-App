import { useQuery, useMutation } from "@apollo/client";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
  GET_MOVIES,
  ADD_MOVIE,
  TOGGLE_WATCHED,
  DELETE_MOVIE,
} from "./graphql/queries";
import "./App.css";

export default function App() {
  const { data } = useQuery(GET_MOVIES);

  const [addMovie] = useMutation(ADD_MOVIE, {
    refetchQueries: [{ query: GET_MOVIES }],
  });

  const [toggleWatched] = useMutation(TOGGLE_WATCHED);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.2,
      },
    },
  };

  const cardVariants = {
    hidden: {
      opacity: 0,
      y: 30,
      filter: "blur(6px)",
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.5,
        ease: "easeOut",
      },
    },
    exit: {
      opacity: 0,
      y: 40,
      transition: { duration: 0.25 },
    },
  };


  const [deleteMovie] = useMutation(DELETE_MOVIE, {
    update(cache, { data: { deleteMovie } }) {
      cache.modify({
        fields: {
          movies(existingMovies = [], { readField }) {
            return existingMovies.filter(
              (movie) => readField("id", movie) !== deleteMovie
            );
          },
        },
      });
    },
  });

  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");

  const handleAdd = () => {
    if (!title || !year) return;
    addMovie({ variables: { title, year: Number(year) } });
    setTitle("");
    setYear("");
  };

  return (
    <div className="app">
      <motion.h1
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
      >
        🎬 Movie Watchlist
      </motion.h1>


      <motion.div
        className="input-bar"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        <input
          placeholder="Movie title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          placeholder="Year"
          value={year}
          onChange={(e) => setYear(e.target.value)}
        />
        <button onClick={handleAdd}>+ Add</button>
      </motion.div>


      <motion.div
        className="grid"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        layout
      >
        <AnimatePresence>
          {data?.movies.map((m) => (
            <motion.div
              key={m.id}
              layout
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className={`card ${m.isWatched ? "watched" : ""}`}
            >

              <h3>{m.title}</h3>
              <p>{m.year}</p>

              <div className="actions">
                <button
                  onClick={() =>
                    toggleWatched({
                      variables: { id: m.id },
                      optimisticResponse: {
                        toggleWatched: {
                          id: m.id,
                          isWatched: !m.isWatched,
                          __typename: "Movie",
                        },
                      },
                    })
                  }
                >
                  {m.isWatched ? "Watched ✔" : "Mark Watched"}
                </button>

                <button
                  className="delete"
                  onClick={() =>
                    deleteMovie({
                      variables: { id: m.id },
                      optimisticResponse: {
                        deleteMovie: m.id,
                      },
                    })
                  }
                >
                  🗑️
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
