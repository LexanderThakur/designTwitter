import NavBar from "./NavBar";
import Container from "./Container";
import TweetCard from "./TweetCard";

export default function Explore() {
  return (
    <>
      <NavBar />
      <Container>
        <TweetCard />
        <TweetCard />
        <TweetCard />
        <TweetCard />
      </Container>
    </>
  );
}
