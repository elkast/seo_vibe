// Global state
let currentStep = 1;
let selectedTheme = null;
let vibeData = {};
let friendsList = [];
let currentVibeId = null;
let currentCommentsPage = null;

// Theme configurations
const themes = {
    music: {
        title: "Ma vibe musicale",
        emoji: "🎵",
        question: "3 sons qui te définissent en ce moment :",
        inputs: [
            { placeholder: "Ton premier son", type: "text" },
            { placeholder: "Ton deuxième son", type: "text" },
            { placeholder: "Ton troisième son", type: "text" }
        ]
    },
    movie: {
        title: "Mon film culte",
        emoji: "🎬",
        question: "Le film qui te représente le mieux :",
        inputs: [
            { placeholder: "Nom du film", type: "text" },
            { placeholder: "Pourquoi ce film ?", type: "textarea" }
        ]
    },
    food: {
        title: "Ma bouffe comfort",
        emoji: "🍕",
        question: "Ce que tu manges quand ça va pas :",
        inputs: [
            { placeholder: "Ton plat réconfort", type: "text" },
            { placeholder: "Ta boisson réconfort", type: "text" },
            { placeholder: "Ton dessert réconfort", type: "text" }
        ]
    },
    personality: {
        title: "Ma vraie personnalité",
        emoji: "✨",
        question: "3 mots pour te décrire vraiment :",
        inputs: [
            { placeholder: "Premier mot", type: "text" },
            { placeholder: "Deuxième mot", type: "text" },
            { placeholder: "Troisième mot", type: "text" }
        ]
    }
};

// DOM elements
const createVibeBtn = document.getElementById('createVibeBtn');
const modal = document.getElementById('createVibeModal');
const closeModal = document.getElementById('closeModal');
const nextBtn = document.getElementById('nextBtn');
const prevBtn = document.getElementById('prevBtn');
const progressFill = document.getElementById('progressFill');
const stepIndicator = document.getElementById('stepIndicator');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    loadUrlVibe();
});

function initializeEventListeners() {
    // Modal controls
    createVibeBtn.addEventListener('click', openCreateVibeModal);
    closeModal.addEventListener('click', closeCreateVibeModal);
    
    // Form navigation
    nextBtn.addEventListener('click', nextStep);
    prevBtn.addEventListener('click', prevStep);
    
    // Theme selection
    document.querySelectorAll('.theme-card').forEach(card => {
        card.addEventListener('click', () => selectTheme(card.dataset.theme));
    });
    
    // Friends management
    const addFriendBtn = document.getElementById('addFriend');
    const friendInput = document.getElementById('friendInput');
    
    addFriendBtn.addEventListener('click', addFriend);
    friendInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addFriend();
    });

    // Vibe actions
    document.getElementById('shareVibeBtn')?.addEventListener('click', shareVibe);
    document.getElementById('startVoteBtn')?.addEventListener('click', startVoting);
    document.getElementById('submitVoteBtn')?.addEventListener('click', submitVote);
    document.getElementById('newVibeBtn')?.addEventListener('click', createNewVibe);
    document.getElementById('shareResultsBtn')?.addEventListener('click', shareResults);
    
    // Comments
    document.getElementById('addCommentBtn')?.addEventListener('click', addComment);
    document.getElementById('loadMoreComments')?.addEventListener('click', loadMoreComments);
    
    // Listen for comment events
    if (window.websim && window.websim.addEventListener) {
        window.websim.addEventListener('comment:created', handleNewComment);
    }
    
    // Close modal on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeCreateVibeModal();
    });
}

function openCreateVibeModal() {
    modal.classList.add('active');
    resetForm();
}

function closeCreateVibeModal() {
    modal.classList.remove('active');
    resetForm();
}

function resetForm() {
    currentStep = 1;
    selectedTheme = null;
    vibeData = {};
    friendsList = [];
    updateStepDisplay();
    document.querySelectorAll('.theme-card').forEach(card => {
        card.classList.remove('selected');
    });
    document.getElementById('friendsList').innerHTML = '';
}

function selectTheme(theme) {
    selectedTheme = theme;
    document.querySelectorAll('.theme-card').forEach(card => {
        card.classList.remove('selected');
    });
    document.querySelector(`[data-theme="${theme}"]`).classList.add('selected');
    nextBtn.disabled = false;
}

function nextStep() {
    if (currentStep === 1 && !selectedTheme) {
        alert('Choisis un thème d\'abord !');
        return;
    }
    
    if (currentStep === 2) {
        if (!validateStep2()) return;
        saveVibeContent();
    }
    
    if (currentStep === 3) {
        if (!validateStep3()) return;
        createVibe();
        return;
    }
    
    currentStep++;
    updateStepDisplay();
    
    if (currentStep === 2) {
        setupContentInputs();
    }
}

function prevStep() {
    currentStep--;
    updateStepDisplay();
}

function updateStepDisplay() {
    // Update progress bar
    const progress = (currentStep / 3) * 100;
    progressFill.style.width = `${progress}%`;
    stepIndicator.textContent = `Étape ${currentStep}/3`;
    
    // Show/hide steps
    document.querySelectorAll('.form-step').forEach((step, index) => {
        step.classList.toggle('active', index + 1 === currentStep);
    });
    
    // Update buttons
    prevBtn.style.display = currentStep === 1 ? 'none' : 'block';
    nextBtn.textContent = currentStep === 3 ? 'Créer mon Vibe' : 'Suivant';
    nextBtn.disabled = currentStep === 1 && !selectedTheme;
}

function setupContentInputs() {
    const theme = themes[selectedTheme];
    const container = document.getElementById('contentInputs');
    const title = document.getElementById('selectedThemeTitle');
    
    title.innerHTML = `${theme.emoji} ${theme.title}`;
    
    let html = `<p style="margin-bottom: 1.5rem; color: #666;">${theme.question}</p>`;
    
    theme.inputs.forEach((input, index) => {
        if (input.type === 'textarea') {
            html += `
                <div class="content-input">
                    <textarea id="content_${index}" placeholder="${input.placeholder}" rows="3"></textarea>
                </div>
            `;
        } else {
            html += `
                <div class="content-input">
                    <input type="text" id="content_${index}" placeholder="${input.placeholder}">
                </div>
            `;
        }
    });
    
    container.innerHTML = html;
}

function validateStep2() {
    const theme = themes[selectedTheme];
    for (let i = 0; i < theme.inputs.length; i++) {
        const input = document.getElementById(`content_${i}`);
        if (!input.value.trim()) {
            alert('Remplis tous les champs !');
            input.focus();
            return false;
        }
    }
    return true;
}

function validateStep3() {
    const username = document.getElementById('username').value.trim();
    if (!username) {
        alert('Entre ton pseudo !');
        document.getElementById('username').focus();
        return false;
    }
    return true;
}

function saveVibeContent() {
    const theme = themes[selectedTheme];
    vibeData.content = [];
    
    for (let i = 0; i < theme.inputs.length; i++) {
        const input = document.getElementById(`content_${i}`);
        vibeData.content.push(input.value.trim());
    }
}

function addFriend() {
    const input = document.getElementById('friendInput');
    const name = input.value.trim();
    
    if (name && !friendsList.includes(name)) {
        friendsList.push(name);
        updateFriendsList();
        input.value = '';
    }
}

function removeFriend(name) {
    friendsList = friendsList.filter(friend => friend !== name);
    updateFriendsList();
}

function updateFriendsList() {
    const container = document.getElementById('friendsList');
    container.innerHTML = friendsList.map(friend => `
        <div class="friend-tag">
            ${friend}
            <button onclick="removeFriend('${friend}')">&times;</button>
        </div>
    `).join('');
}

async function createVibe() {
    const username = document.getElementById('username').value.trim();
    
    vibeData.theme = selectedTheme;
    vibeData.author = username;
    vibeData.friends = [...friendsList];
    vibeData.id = generateId();
    vibeData.votes = [];
    vibeData.created = new Date().toISOString();
    
    // Save to localStorage for demo
    const vibes = JSON.parse(localStorage.getItem('vibeChecks') || '[]');
    vibes.push(vibeData);
    localStorage.setItem('vibeChecks', JSON.stringify(vibes));
    
    currentVibeId = vibeData.id;
    closeCreateVibeModal();
    displayVibe(vibeData);
    
    // Update URL
    const newUrl = `${window.location.origin}${window.location.pathname}?vibe=${vibeData.id}`;
    window.history.pushState({}, '', newUrl);
    
    // Load comments for this vibe
    loadComments();
}

function displayVibe(vibe) {
    const theme = themes[vibe.theme];
    
    // Hide hero and how-it-works
    document.querySelector('.hero').style.display = 'none';
    document.querySelector('.how-it-works').style.display = 'none';
    
    // Show vibe display
    document.getElementById('vibeDisplay').style.display = 'block';
    
    // Update content
    document.getElementById('vibeTitle').innerHTML = `${theme.emoji} ${theme.title}`;
    document.getElementById('vibeAuthor').textContent = vibe.author;
    
    const contentDisplay = document.getElementById('vibeContentDisplay');
    contentDisplay.innerHTML = `
        <p style="margin-bottom: 1rem; color: #666;">${theme.question}</p>
        ${vibe.content.map(item => `<div class="vibe-item">${item}</div>`).join('')}
    `;
    
    // Show comments section
    document.getElementById('commentsSection').style.display = 'block';
}

function shareVibe() {
    const shareUrl = `${window.location.origin}${window.location.pathname}?vibe=${currentVibeId}`;
    const theme = themes[vibeData.theme];
    const shareText = `🔮 Devine ma vibe ! ${theme.emoji} ${theme.title}\n\n${shareUrl}`;
    
    if (navigator.share) {
        navigator.share({
            title: 'VibeCheck',
            text: shareText,
            url: shareUrl
        });
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(shareText).then(() => {
            alert('Lien copié ! Colle-le dans ta story 📱');
        });
    }
}

function startVoting() {
    document.getElementById('vibeDisplay').style.display = 'none';
    document.getElementById('votingInterface').style.display = 'block';
    
    setupVotingInterface();
}

function setupVotingInterface() {
    const theme = themes[vibeData.theme];
    
    document.getElementById('votingTheme').innerHTML = `${theme.emoji} ${theme.title}`;
    
    const voteContent = document.getElementById('voteVibeContent');
    voteContent.innerHTML = `
        <p style="margin-bottom: 1rem; color: #666;">${theme.question}</p>
        ${vibeData.content.map(item => `<div class="vibe-item">${item}</div>`).join('')}
    `;
    
    // Create voting options (friends + author + some random options)
    const votingOptions = [...vibeData.friends, vibeData.author];
    if (votingOptions.length < 4) {
        const randomNames = ['Alex', 'Jordan', 'Sam', 'Casey', 'Morgan', 'Riley'];
        while (votingOptions.length < 4) {
            const randomName = randomNames[Math.floor(Math.random() * randomNames.length)];
            if (!votingOptions.includes(randomName)) {
                votingOptions.push(randomName);
            }
        }
    }
    
    // Shuffle options
    const shuffled = votingOptions.sort(() => Math.random() - 0.5);
    
    const votingList = document.getElementById('votingList');
    votingList.innerHTML = shuffled.map(name => `
        <div class="vote-option" data-name="${name}">
            <div style="width: 30px; height: 30px; border-radius: 50%; background: linear-gradient(45deg, #667eea, #764ba2); display: flex; align-items: center; justify-content: center; color: white; font-weight: 600;">
                ${name.charAt(0).toUpperCase()}
            </div>
            ${name}
        </div>
    `).join('');
    
    // Add click handlers
    document.querySelectorAll('.vote-option').forEach(option => {
        option.addEventListener('click', () => selectVoteOption(option));
    });
}

function selectVoteOption(option) {
    document.querySelectorAll('.vote-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    option.classList.add('selected');
    document.getElementById('submitVoteBtn').disabled = false;
}

async function submitVote() {
    const selected = document.querySelector('.vote-option.selected');
    if (!selected) return;
    
    const votedFor = selected.dataset.name;
    const isCorrect = votedFor === vibeData.author;
    
    // Save vote
    const vote = {
        votedFor,
        isCorrect,
        timestamp: new Date().toISOString()
    };
    
    vibeData.votes.push(vote);
    
    // Update localStorage
    const vibes = JSON.parse(localStorage.getItem('vibeChecks') || '[]');
    const index = vibes.findIndex(v => v.id === vibeData.id);
    if (index !== -1) {
        vibes[index] = vibeData;
        localStorage.setItem('vibeChecks', JSON.stringify(vibes));
    }
    
    // Show results
    showVoteResults();
    
    // Post a comment about the vote
    if (window.websim && window.websim.postComment) {
        const resultText = isCorrect ? 
            `✅ J'ai deviné ! Cette vibe c'était bien ${vibeData.author} !` :
            `❌ Je pensais que c'était ${votedFor}... Mais c'était ${vibeData.author} !`;
        
        try {
            await window.websim.postComment({
                content: resultText
            });
        } catch (error) {
            console.log('Could not post comment:', error);
        }
    }
}

function showVoteResults() {
    document.getElementById('votingInterface').style.display = 'none';
    document.getElementById('resultsView').style.display = 'block';
    
    // Calculate recognition percentage
    const correctVotes = vibeData.votes.filter(vote => vote.isCorrect).length;
    const totalVotes = vibeData.votes.length;
    const recognitionPercent = totalVotes > 0 ? Math.round((correctVotes / totalVotes) * 100) : 0;
    
    document.getElementById('recognitionScore').textContent = `${recognitionPercent}%`;
    
    // Generate badge based on score
    let badge = '';
    if (recognitionPercent >= 80) {
        badge = '👑 Vibe Iconique - Tes amis te connaissent par cœur !';
    } else if (recognitionPercent >= 60) {
        badge = '✨ Vibe Reconnaissable - Tu as une personnalité marquée !';
    } else if (recognitionPercent >= 40) {
        badge = '🎭 Vibe Mystérieuse - Tu gardes une part de mystère !';
    } else {
        badge = '🦄 Vibe Unique - Tu es plein(e) de surprises !';
    }
    
    document.getElementById('vibeBadge').innerHTML = badge;
    
    // Show vote breakdown
    const breakdown = document.getElementById('resultsBreakdown');
    const voteCounts = {};
    vibeData.votes.forEach(vote => {
        voteCounts[vote.votedFor] = (voteCounts[vote.votedFor] || 0) + 1;
    });
    
    const breakdownHtml = Object.entries(voteCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => {
            const isCorrect = name === vibeData.author;
            return `
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0; ${isCorrect ? 'font-weight: 600; color: #667eea;' : ''}">
                    <span>${name} ${isCorrect ? '✅' : ''}</span>
                    <span>${count} vote${count > 1 ? 's' : ''}</span>
                </div>
            `;
        }).join('');
    
    breakdown.innerHTML = `
        <h4 style="margin-bottom: 1rem;">Répartition des votes :</h4>
        ${breakdownHtml}
    `;
}

function createNewVibe() {
    // Reset everything
    document.getElementById('resultsView').style.display = 'none';
    document.getElementById('vibeDisplay').style.display = 'none';
    document.getElementById('commentsSection').style.display = 'none';
    document.querySelector('.hero').style.display = 'flex';
    document.querySelector('.how-it-works').style.display = 'block';
    
    // Clear URL
    window.history.pushState({}, '', window.location.pathname);
    
    resetForm();
}

function shareResults() {
    const recognitionPercent = document.getElementById('recognitionScore').textContent;
    const shareText = `🔮 Résultat de mon VibeCheck : ${recognitionPercent} de mes potes m'ont reconnu(e) !\n\nEt toi, tu me reconnaitrais ?`;
    
    if (navigator.share) {
        navigator.share({
            title: 'Mon VibeCheck',
            text: shareText,
            url: window.location.href
        });
    } else {
        navigator.clipboard.writeText(shareText).then(() => {
            alert('Résultat copié ! Partage sur tes stories 📱');
        });
    }
}

function loadUrlVibe() {
    const urlParams = new URLSearchParams(window.location.search);
    const vibeId = urlParams.get('vibe');
    
    if (vibeId) {
        const vibes = JSON.parse(localStorage.getItem('vibeChecks') || '[]');
        const vibe = vibes.find(v => v.id === vibeId);
        
        if (vibe) {
            vibeData = vibe;
            currentVibeId = vibeId;
            displayVibe(vibe);
            loadComments();
        }
    }
}

function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

// Comments functionality
async function loadComments() {
    if (!window.websim) return;
    
    try {
        const project = await window.websim.getCurrentProject();
        const response = await fetch(`/api/v1/projects/${project.id}/comments`);
        const data = await response.json();
        
        displayComments(data.comments.data);
        currentCommentsPage = data.comments.meta;
        
        // Show load more button if there are more comments
        const loadMoreBtn = document.getElementById('loadMoreComments');
        if (data.comments.meta.has_next_page) {
            loadMoreBtn.style.display = 'block';
        }
    } catch (error) {
        console.log('Could not load comments:', error);
    }
}

async function loadMoreComments() {
    if (!window.websim || !currentCommentsPage?.end_cursor) return;
    
    try {
        const project = await window.websim.getCurrentProject();
        const response = await fetch(`/api/v1/projects/${project.id}/comments?after=${currentCommentsPage.end_cursor}`);
        const data = await response.json();
        
        appendComments(data.comments.data);
        currentCommentsPage = data.comments.meta;
        
        // Hide load more button if no more comments
        if (!data.comments.meta.has_next_page) {
            document.getElementById('loadMoreComments').style.display = 'none';
        }
    } catch (error) {
        console.log('Could not load more comments:', error);
    }
}

function displayComments(comments) {
    const commentsList = document.getElementById('commentsList');
    commentsList.innerHTML = comments.map(item => createCommentHTML(item.comment)).join('');
}

function appendComments(comments) {
    const commentsList = document.getElementById('commentsList');
    const newCommentsHTML = comments.map(item => createCommentHTML(item.comment)).join('');
    commentsList.insertAdjacentHTML('beforeend', newCommentsHTML);
}

function createCommentHTML(comment) {
    const timeAgo = getTimeAgo(comment.created_at);
    const avatarLetter = comment.author.username.charAt(0).toUpperCase();
    
    // Use marked to parse markdown content if available
    let contentHTML = comment.raw_content;
    if (window.marked && window.DOMPurify) {
        contentHTML = window.DOMPurify.sanitize(window.marked.parse(comment.raw_content));
    }
    
    // Add tip badge if this is a tip comment
    let tipBadge = '';
    if (comment.card_data?.type === 'tip_comment') {
        tipBadge = `<div style="background: linear-gradient(45deg, #feca57, #ff6b6b); color: white; padding: 0.3rem 0.8rem; border-radius: 15px; font-size: 0.8rem; margin-left: auto;">💰 ${comment.card_data.credits_spent} crédits</div>`;
    }
    
    return `
        <div class="comment">
            <div class="comment-header">
                <div class="comment-avatar">${avatarLetter}</div>
                <div>
                    <div class="comment-author">${comment.author.username}</div>
                    <div class="comment-time">${timeAgo}</div>
                </div>
                ${tipBadge}
            </div>
            <div class="comment-content">${contentHTML}</div>
        </div>
    `;
}

async function addComment() {
    if (!window.websim) {
        alert('Fonctionnalité non disponible');
        return;
    }
    
    const theme = themes[vibeData?.theme];
    const defaultText = currentVibeId ? 
        `Cette vibe ${theme?.emoji || '✨'} me fait penser à...` :
        `Cool concept ! J'ai hâte de tester VibeCheck 🔮`;
    
    try {
        await window.websim.postComment({
            content: defaultText
        });
    } catch (error) {
        console.log('Could not post comment:', error);
    }
}

function handleNewComment(data) {
    // Add the new comment to the top of the list
    const commentsList = document.getElementById('commentsList');
    const newCommentHTML = createCommentHTML(data.comment);
    commentsList.insertAdjacentHTML('afterbegin', newCommentHTML);
    
    // Add a subtle animation to highlight the new comment
    const newCommentElement = commentsList.firstElementChild;
    newCommentElement.style.backgroundColor = '#f8f9ff';
    setTimeout(() => {
        newCommentElement.style.backgroundColor = '';
    }, 3000);
}

function getTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = (now - date) / 1000;
    
    if (diffInSeconds < 60) {
        return 'À l\'instant';
    } else if (diffInSeconds < 3600) {
        return `${Math.floor(diffInSeconds / 60)} min`;
    } else if (diffInSeconds < 86400) {
        return `${Math.floor(diffInSeconds / 3600)} h`;
    } else {
        return `${Math.floor(diffInSeconds / 86400)} j`;
    }
}

// Make functions available globally for onclick handlers
window.removeFriend = removeFriend;

