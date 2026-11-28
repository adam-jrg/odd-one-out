export interface Topic {
  id: string;
  name: string;
  emoji: string;
  words: string[]; // exactly 16
}

export const TOPICS: Topic[] = [
  { id: "breakfast", name: "Breakfast", emoji: "🥞", words: ["Pancakes", "Toast", "Cereal", "Porridge", "Bacon", "Eggs", "Waffles", "Croissant", "Yoghurt", "Smoothie", "Bagel", "Sausage", "Hash Brown", "Muffin", "Beans", "Orange Juice"] },
  { id: "animals", name: "Wild Animals", emoji: "🦁", words: ["Lion", "Elephant", "Giraffe", "Zebra", "Gorilla", "Kangaroo", "Penguin", "Crocodile", "Panda", "Wolf", "Hippo", "Cheetah", "Koala", "Rhino", "Polar Bear", "Flamingo"] },
  { id: "sports", name: "Sports", emoji: "⚽", words: ["Football", "Tennis", "Basketball", "Golf", "Swimming", "Boxing", "Cricket", "Rugby", "Skiing", "Surfing", "Cycling", "Darts", "Snooker", "Volleyball", "Archery", "Gymnastics"] },
  { id: "jobs", name: "Jobs", emoji: "👩‍🚒", words: ["Doctor", "Teacher", "Firefighter", "Chef", "Pilot", "Plumber", "Astronaut", "Farmer", "Dentist", "Lawyer", "Police Officer", "Hairdresser", "Builder", "Nurse", "Vet", "Magician"] },
  { id: "countries", name: "Countries", emoji: "🌍", words: ["France", "Japan", "Brazil", "Egypt", "Australia", "Canada", "Italy", "Mexico", "India", "China", "Spain", "Greece", "Iceland", "Kenya", "Germany", "USA"] },
  { id: "school", name: "At School", emoji: "🏫", words: ["Homework", "Teacher", "Lunchbox", "Detention", "Playground", "Exam", "Whiteboard", "Backpack", "Pencil", "Library", "Uniform", "Assembly", "Timetable", "Science Lab", "Bell", "School Bus"] },
  { id: "superpowers", name: "Superpowers", emoji: "🦸", words: ["Flying", "Invisibility", "Super Strength", "Telepathy", "Time Travel", "Teleporting", "Shape Shifting", "X-Ray Vision", "Super Speed", "Healing", "Fire Breath", "Mind Control", "Shrinking", "Talking to Animals", "Laser Eyes", "Immortality"] },
  { id: "instruments", name: "Musical Instruments", emoji: "🎸", words: ["Guitar", "Piano", "Drums", "Violin", "Trumpet", "Flute", "Saxophone", "Harp", "Cello", "Bagpipes", "Ukulele", "Triangle", "Tuba", "Harmonica", "Accordion", "Xylophone"] },
  { id: "weather", name: "Weather", emoji: "⛈️", words: ["Rain", "Snow", "Thunder", "Lightning", "Fog", "Hail", "Rainbow", "Tornado", "Hurricane", "Sunshine", "Drizzle", "Frost", "Heatwave", "Wind", "Cloud", "Sleet"] },
  { id: "holidays", name: "Celebrations", emoji: "🎉", words: ["Christmas", "Birthday", "Halloween", "Easter", "Wedding", "New Year", "Bonfire Night", "Valentine's Day", "Diwali", "Graduation", "Baby Shower", "Anniversary", "Hanukkah", "Eid", "Carnival", "Prom"] },
  { id: "kitchen", name: "In the Kitchen", emoji: "🍳", words: ["Fridge", "Oven", "Kettle", "Toaster", "Microwave", "Spatula", "Frying Pan", "Whisk", "Blender", "Sink", "Cutting Board", "Ladle", "Dishwasher", "Colander", "Rolling Pin", "Oven Gloves"] },
  { id: "fruit", name: "Fruit", emoji: "🍓", words: ["Apple", "Banana", "Strawberry", "Mango", "Pineapple", "Grape", "Watermelon", "Kiwi", "Cherry", "Lemon", "Peach", "Coconut", "Orange", "Blueberry", "Pear", "Raspberry"] },
  { id: "landmarks", name: "Famous Places", emoji: "🗼", words: ["Eiffel Tower", "Big Ben", "Pyramids", "Great Wall", "Statue of Liberty", "Colosseum", "Taj Mahal", "Stonehenge", "Grand Canyon", "Niagara Falls", "Mount Everest", "Sydney Opera House", "Machu Picchu", "Hollywood Sign", "Leaning Tower", "Golden Gate Bridge"] },
  { id: "space", name: "Space", emoji: "🚀", words: ["Moon", "Sun", "Mars", "Black Hole", "Comet", "Asteroid", "Rocket", "Astronaut", "Galaxy", "Saturn", "Alien", "Satellite", "Meteor", "Telescope", "Space Station", "Jupiter"] },
  { id: "ocean", name: "Under the Sea", emoji: "🐙", words: ["Shark", "Octopus", "Dolphin", "Whale", "Jellyfish", "Coral", "Starfish", "Seahorse", "Crab", "Turtle", "Seaweed", "Submarine", "Shipwreck", "Lobster", "Clownfish", "Squid"] },
  { id: "vehicles", name: "Vehicles", emoji: "🚗", words: ["Car", "Bus", "Train", "Bicycle", "Helicopter", "Motorbike", "Tractor", "Submarine", "Scooter", "Taxi", "Ambulance", "Hot Air Balloon", "Skateboard", "Canoe", "Tram", "Lorry"] },
  { id: "pizza", name: "Pizza Toppings", emoji: "🍕", words: ["Pepperoni", "Mushroom", "Pineapple", "Ham", "Olives", "Onion", "Chicken", "Peppers", "Sweetcorn", "Anchovies", "Jalapeños", "Spinach", "Bacon", "Tomato", "Extra Cheese", "Sausage"] },
  { id: "spooky", name: "Spooky Things", emoji: "👻", words: ["Ghost", "Vampire", "Zombie", "Witch", "Werewolf", "Skeleton", "Mummy", "Haunted House", "Pumpkin", "Bat", "Spider", "Graveyard", "Black Cat", "Cauldron", "Broomstick", "Monster"] },
  { id: "fairytale", name: "Fairy Tales", emoji: "🧚", words: ["Dragon", "Princess", "Castle", "Wizard", "Unicorn", "Troll", "Giant", "Mermaid", "Fairy", "Knight", "Magic Wand", "Glass Slipper", "Beanstalk", "Poison Apple", "Gingerbread House", "Talking Mirror"] },
  { id: "body", name: "The Body", emoji: "🫀", words: ["Heart", "Brain", "Nose", "Elbow", "Knee", "Teeth", "Tongue", "Eyebrow", "Lungs", "Belly Button", "Toes", "Ears", "Skeleton", "Fingernail", "Hair", "Chin"] },
  { id: "drinks", name: "Drinks", emoji: "🥤", words: ["Tea", "Coffee", "Milkshake", "Lemonade", "Hot Chocolate", "Water", "Cola", "Smoothie", "Orange Juice", "Milk", "Iced Tea", "Bubble Tea", "Slushie", "Energy Drink", "Coconut Water", "Apple Juice"] },
  { id: "hobbies", name: "Hobbies", emoji: "🎨", words: ["Painting", "Gaming", "Reading", "Gardening", "Fishing", "Knitting", "Baking", "Dancing", "Photography", "Camping", "Chess", "Karaoke", "Hiking", "Skateboarding", "Puzzles", "Pottery"] },
  { id: "clothes", name: "Clothes", emoji: "👕", words: ["T-Shirt", "Jeans", "Hoodie", "Socks", "Scarf", "Hat", "Trainers", "Dress", "Jacket", "Pyjamas", "Gloves", "Shorts", "Tie", "Swimsuit", "Wellies", "Onesie"] },
  { id: "house", name: "Rooms & Places at Home", emoji: "🏠", words: ["Kitchen", "Bathroom", "Bedroom", "Garden", "Attic", "Garage", "Basement", "Living Room", "Hallway", "Shed", "Balcony", "Stairs", "Driveway", "Porch", "Loft", "Conservatory"] },
  { id: "desserts", name: "Desserts", emoji: "🍰", words: ["Ice Cream", "Brownie", "Cheesecake", "Doughnut", "Trifle", "Jelly", "Apple Crumble", "Cupcake", "Tiramisu", "Pavlova", "Sundae", "Cookie", "Churros", "Pudding", "Macaron", "Lolly"] },
  { id: "pets", name: "Pets", emoji: "🐶", words: ["Dog", "Cat", "Hamster", "Goldfish", "Rabbit", "Parrot", "Guinea Pig", "Tortoise", "Snake", "Lizard", "Horse", "Ferret", "Budgie", "Mouse", "Axolotl", "Chicken"] },
  { id: "tech", name: "Gadgets", emoji: "📱", words: ["Phone", "Laptop", "Headphones", "Smartwatch", "Tablet", "Drone", "Camera", "Game Console", "Speaker", "Robot Vacuum", "VR Headset", "Charger", "TV Remote", "Printer", "Keyboard", "E-Reader"] },
  { id: "beach", name: "At the Beach", emoji: "🏖️", words: ["Sandcastle", "Sunscreen", "Waves", "Seagull", "Deckchair", "Bucket", "Spade", "Lifeguard", "Ice Cream Van", "Shells", "Towel", "Sunglasses", "Rock Pool", "Surfboard", "Pier", "Flip Flops"] },
  { id: "movies", name: "Film Genres", emoji: "🎬", words: ["Horror", "Comedy", "Romance", "Action", "Western", "Musical", "Sci-Fi", "Documentary", "Cartoon", "Thriller", "Fantasy", "Mystery", "Superhero", "War", "Disaster", "Heist"] },
  { id: "camping", name: "Camping", emoji: "⛺", words: ["Tent", "Campfire", "Sleeping Bag", "Torch", "Marshmallows", "Compass", "Map", "Mosquito", "Backpack", "Hiking Boots", "Lantern", "Bear", "Canoe", "Stars", "Firewood", "Ghost Story"] },
  { id: "toys", name: "Toys & Games", emoji: "🧸", words: ["Teddy Bear", "Yo-Yo", "Kite", "Lego", "Jigsaw", "Doll", "Rubik's Cube", "Frisbee", "Skipping Rope", "Water Pistol", "Marbles", "Toy Car", "Slinky", "Playing Cards", "Dominoes", "Spinning Top"] },
  { id: "music", name: "Music Styles", emoji: "🎤", words: ["Pop", "Rock", "Rap", "Jazz", "Classical", "Country", "Reggae", "Metal", "Disco", "Opera", "Blues", "Punk", "Techno", "K-Pop", "Folk", "Gospel"] },
  { id: "transportplaces", name: "Places in Town", emoji: "🏙️", words: ["Supermarket", "Cinema", "Hospital", "Library", "Park", "Bank", "Post Office", "Gym", "Museum", "Café", "Train Station", "Zoo", "Bowling Alley", "Swimming Pool", "Petrol Station", "Hairdresser"] },
  { id: "fastfood", name: "Takeaway Food", emoji: "🍔", words: ["Burger", "Fries", "Fried Chicken", "Kebab", "Sushi", "Noodles", "Fish & Chips", "Hot Dog", "Tacos", "Curry", "Dumplings", "Burrito", "Nachos", "Pizza", "Spring Rolls", "Wrap"] },
  { id: "garden", name: "In the Garden", emoji: "🌻", words: ["Lawnmower", "Sunflower", "Worm", "Hose", "Trampoline", "Gnome", "Bird Feeder", "Shed", "Wheelbarrow", "Snail", "Pond", "Hedge", "Barbecue", "Swing", "Rose", "Compost"] },
  { id: "circus", name: "Circus & Fairground", emoji: "🎪", words: ["Clown", "Juggler", "Ringmaster", "Trapeze", "Tightrope", "Candyfloss", "Ferris Wheel", "Rollercoaster", "Dodgems", "Carousel", "Popcorn", "Acrobat", "Ghost Train", "Fire Eater", "Stilts", "Hook-a-Duck"] },
  { id: "emotions", name: "Feelings", emoji: "😵", words: ["Happy", "Angry", "Nervous", "Jealous", "Bored", "Excited", "Scared", "Embarrassed", "Proud", "Confused", "Lonely", "Grumpy", "Surprised", "Sleepy", "Hungry", "In Love"] },
  { id: "bathroom", name: "In the Bathroom", emoji: "🛁", words: ["Toothbrush", "Shampoo", "Bath", "Shower", "Towel", "Soap", "Mirror", "Toilet Roll", "Rubber Duck", "Razor", "Hairdryer", "Bath Bomb", "Plunger", "Floss", "Sponge", "Scales"] },
  { id: "winter", name: "Winter", emoji: "⛄", words: ["Snowman", "Sledge", "Hot Water Bottle", "Ice Skating", "Mittens", "Snowball", "Icicle", "Penguin", "Fireplace", "Woolly Hat", "Advent Calendar", "Igloo", "Reindeer", "Hot Soup", "Frozen Lake", "Blanket"] },
  { id: "pirates", name: "Pirates", emoji: "🏴‍☠️", words: ["Treasure", "Parrot", "Eye Patch", "Cannon", "Plank", "Island", "Map", "Hook", "Ship", "Captain", "Gold Coins", "Telescope", "Anchor", "Rum", "Skull Flag", "Wooden Leg"] },
];

export function getTopic(id: string): Topic {
  const t = TOPICS.find((x) => x.id === id);
  if (!t) throw new Error(`Unknown topic ${id}`);
  return t;
}
