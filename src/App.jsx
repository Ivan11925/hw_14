import React, { Component } from "react";
import axios from "axios";
import SearchBar from "./component/SearchBar";
import ImageGallery from "./component/ImageGallary";
import Button from "./component/Button";
import Loader from "./component/Loader";
import Modal from "./component/Modal";
import "./App.css";

const API_KEY = "49872454-9767e1c374f2b6890d8682662";
const BASE_URL = "https://pixabay.com/api/";
const PER_PAGE = 12;

class App extends Component {
  state = {
    images: [],
    query: "",
    page: 1,
    loading: false,
    error: null,
    modalImage: null,
    totalHits: 0,
  };

  fetchImages = async (query, page) => {
    this.setState({ loading: true, error: null });

    try {
      const response = await axios.get(BASE_URL, {
        params: {
          q: query,
          page,
          key: API_KEY,
          image_type: "photo",
          orientation: "horizontal",
          per_page: PER_PAGE,
        },
      });

      const { hits, totalHits } = response.data;

      this.setState((prevState) => ({
        images: page === 1 ? hits : [...prevState.images, ...hits],
        totalHits,
        loading: false,
      }));
    } catch (error) {
      this.setState({
        error: "Something went wrong. Please try again.",
        loading: false,
      });
    }
  };

  handleSearchSubmit = (query) => {
    if (!query.trim()) return;
    this.setState({ query, page: 1, images: [] }, () => {
      this.fetchImages(query, 1);
    });
  };

  loadMore = () => {
    const { query, page } = this.state;
    const nextPage = page + 1;
    this.setState({ page: nextPage }, () => {
      this.fetchImages(query, nextPage);
    });
  };

  openModal = (imageUrl) => {
    this.setState({ modalImage: imageUrl });
  };

  closeModal = () => {
    this.setState({ modalImage: null });
  };

  render() {
    const { images, loading, error, modalImage, totalHits } = this.state;
    const showLoadMore =
      images.length > 0 && images.length < totalHits && !loading;

    return (
      <div className="app">
        <SearchBar onSubmit={this.handleSearchSubmit} />

        {error && <p className="error-message">{error}</p>}

        <ImageGallery images={images} onImageClick={this.openModal} />

        {loading && <Loader />}

        {showLoadMore && <Button onClick={this.loadMore} />}

        {modalImage && (
          <Modal imageUrl={modalImage} onClose={this.closeModal} />
        )}
      </div>
    );
  }
}

export default App;
