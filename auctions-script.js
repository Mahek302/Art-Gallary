// Auctions page specific functionality
document.addEventListener('DOMContentLoaded', function() {
    loadAllAuctions();
    setupAuctionFilters();
    setupLoadMore();
});

// Extended auction data for auctions page
const extendedAuctionData = [
    ...auctionData, // Original 4 auctions
    {
        id: 5,
        title: "Golden Sunset",
        artist: "Rahul Verma",
        image: "https://images.unsplash.com/photo-1550684376-efcbd6e3f031?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        currentBid: 420,
        minBid: 450,
        timeLeft: "6h 15m",
        category: "paintings",
        bids: [
            { bidder: "Lisa T.", amount: 420, time: "45 minutes ago" },
            { bidder: "Mike R.", amount: 400, time: "2 hours ago" }
        ]
    },
    {
        id: 6,
        title: "Urban Dreams",
        artist: "Priya Nair",
        image: "https://images.unsplash.com/photo-1543857778-c4a1a569e