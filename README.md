# UbuntuQuest 🌍
*"I am because we are" - Building community through collective action*

## Overview

UbuntuQuest is a massively multiplayer community game built for Reddit's Devvit platform that promotes the African philosophy of Ubuntu through real-world good deeds. Inspired by Burundian culture and values, players join villages (teams), complete daily missions focused on education, environment, and technology, and earn Ubuntu Tokens while building stronger communities.

### Ubuntu Philosophy
Ubuntu is an ancient African philosophy meaning "I am because we are" - emphasizing our interconnectedness and shared humanity. In UbuntuQuest, individual actions strengthen the entire community, reflecting this timeless wisdom in digital form.

## 🎮 Game Mechanics

### Village System
- **Three Villages**: Each representing core values from Burundian culture
  - 🌱 **Hope Village** (Education): Sharing knowledge, teaching skills, cultural preservation
  - 🌍 **Green Earth Village** (Environment): Conservation, sustainability, community clean-ups
  - 💡 **Wisdom Village** (Technology)**: Innovation, digital literacy, bridging rural-urban gaps

### Daily Missions
- AI-generated missions tailored to each village's focus
- Real-world impact activities with proof submission
- Cultural missions featuring Kirundi wisdom and traditions
- Point values based on complexity and community benefit

### Ubuntu Token System
- Simulated blockchain tokens earned through mission completion
- Community validation through Reddit upvotes
- Unique token IDs stored in Devvit KV store
- Visual badges representing achievements

### Progression & Competition
- Village leaderboards with total community points
- Individual achievement levels and badges
- Weekly challenges and special events
- Cross-village collaboration opportunities

## 🚀 Technical Architecture

### Devvit Platform Integration
- **Interactive Posts**: HTML/JS embeds in Reddit feeds
- **Flair System**: Automatic village assignment and display
- **KV Store**: Persistent data for users, tokens, and villages
- **Schedulers**: Automated daily mission generation
- **Mobile Optimized**: Works on low-connectivity devices

### Kiro AI Integration
- **Dynamic Mission Generation**: AI creates contextual missions from SDGs and current events
- **Proof Validation**: NLP analysis of submission quality
- **Content Automation**: 80% automated content generation for efficiency
- **Cultural Authenticity**: AI ensures Burundian cultural elements are respectfully integrated

### Data Schema
```typescript
interface User {
  id: string;
  village: 'hope' | 'green-earth' | 'wisdom';
  tokens: number;
  completedMissions: string[];
  joinDate: Date;
}

interface Mission {
  id: string;
  village: string;
  title: string;
  description: string;
  points: number;
  proofType: 'comment' | 'photo' | 'link';
  culturalElement?: string;
}

interface UbuntuToken {
  id: string;
  userId: string;
  missionId: string;
  mintDate: Date;
  validationScore: number;
}
```

## 🎯 Hackathon Alignment

### Reddit & Kiro Community Games Challenge
- **Innovation**: First Ubuntu philosophy-based game on Reddit
- **Community Engagement**: Real-world impact through digital interaction
- **Technical Excellence**: Advanced AI integration with Devvit platform
- **Social Impact**: Promotes African values and cross-cultural understanding

### Judging Criteria Alignment
1. **Creativity**: Unique blend of philosophy, culture, and gaming
2. **Technical Implementation**: Sophisticated AI-driven content generation
3. **Community Value**: Measurable real-world positive impact
4. **User Experience**: Intuitive, mobile-first design for global accessibility

## 🛠️ Development Setup

### Prerequisites
- Node.js 22.2.0+
- Reddit Developer Account
- Devvit CLI installed

### Installation
```bash
# Clone and setup
git clone <repository-url>
cd ubuntu-quest
npm install

# Development server
npm run dev

# Build for production
npm run build

# Deploy to Reddit
npm run deploy
```

### Kiro Integration Examples
```typescript
// AI Mission Generation
const generateMission = await kiro.generate({
  prompt: "Create an education mission for Hope Village based on current news",
  context: { village: "hope", culturalElements: ["kirundi", "burundi"] }
});

// Proof Validation
const validateProof = await kiro.analyze({
  text: submissionText,
  criteria: ["authenticity", "effort", "community_benefit"]
});
```

## 📱 User Experience Flow

### 1. Village Selection
![Village Selection Wireframe](assets/wireframe-village-selection.png)
- Interactive post with three village options
- Cultural descriptions and mission examples
- One-click join with automatic flair assignment

### 2. Daily Mission Board
![Mission Board Wireframe](assets/wireframe-mission-board.png)
- Card-based layout showing available missions
- Progress tracking and point values
- Cultural context and Kirundi translations

### 3. Proof Submission
![Proof Submission Wireframe](assets/wireframe-proof-submission.png)
- Simple comment/photo upload interface
- Community validation through upvotes
- Real-time feedback and token minting

### 4. Village Leaderboard
![Leaderboard Wireframe](assets/wireframe-leaderboard.png)
- Real-time village rankings
- Individual achievements and badges
- Weekly challenges and special events

## 🌍 Cultural Integration

### Burundian Elements (30% of missions)
- **Language**: Kirundi phrases and translations
- **Agriculture**: Traditional farming wisdom and modern techniques
- **Community**: Ubuntu philosophy in daily practice
- **Innovation**: Rural technology solutions and digital literacy

### Sample Cultural Missions
1. "Share a Kirundi proverb and its meaning" (Hope Village)
2. "Document a traditional farming technique" (Green Earth Village)
3. "Teach someone to use a smartphone feature" (Wisdom Village)

## 📊 Impact Measurement

### Community Metrics
- Total missions completed across all villages
- Real-world actions documented and verified
- Cross-cultural knowledge sharing instances
- Community engagement and retention rates

### Individual Progress
- Ubuntu Tokens earned and validation scores
- Mission completion streaks and consistency
- Cultural learning achievements
- Community contribution recognition

## 🎬 Demo Video Script

### Opening (0-15s)
"What if every good deed you do could strengthen an entire community? Welcome to UbuntuQuest, where the African philosophy of 'I am because we are' comes to life on Reddit."

### Gameplay Demo (15-45s)
- Show village selection and mission board
- Demonstrate proof submission and validation
- Highlight token minting and leaderboard updates

### Cultural Impact (45-60s)
"From sharing Kirundi wisdom to planting trees, every action connects us across cultures and continents. Join your village. Complete your mission. Build our world."

## 💰 Development Efficiency

### Credit Usage Optimization (Target: <500 credits)
- **AI Mission Generation**: Batch processing for efficiency
- **Template Reuse**: Standardized mission formats with variable content
- **Smart Validation**: Automated checks before human review
- **Cultural Database**: Pre-built Burundian content library

### Development Phases
1. **MVP Core** (150 credits): Basic village system and missions
2. **AI Integration** (200 credits): Dynamic content generation
3. **Cultural Enhancement** (100 credits): Burundian elements integration
4. **Polish & Testing** (50 credits): UI refinement and bug fixes

## 🚀 Future Roadmap

### Post-Hackathon Features
- Real blockchain integration with actual Ubuntu Tokens
- Mobile app companion for offline mission tracking
- Partnership with Burundian organizations for authentic content
- Expansion to other African philosophical traditions

### Scalability Considerations
- Multi-language support starting with Kirundi and French
- Regional mission variations for global communities
- Integration with existing community organizations
- Educational institution partnerships

## 🤝 Contributing

We welcome contributions that honor the Ubuntu philosophy and Burundian cultural values. Please read our contribution guidelines and code of conduct before submitting pull requests.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- The Ubuntu philosophy and African wisdom traditions
- Burundian cultural consultants and community leaders
- Reddit's Devvit platform and developer community
- Kiro AI for intelligent content generation

---

*"Umuntu ni ubuntu" - A person is a person through other people*

**Built with ❤️ for the Reddit & Kiro Community Games Challenge 2025**# ubuntu_quest
