import { cronJobs } from "convex/server";
import { api } from "./_generated/api";

const crons = cronJobs();

crons.interval(
  "fetch-reddit-posts",
  { minutes: 30 },
  api.reddit.fetchRedditSearch
);

export default crons;
