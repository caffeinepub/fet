import Map "mo:core/Map";
import Set "mo:core/Set";
import Text "mo:core/Text";
import List "mo:core/List";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Int "mo:core/Int";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  include MixinStorage();

  // Types
  type PostId = Nat;
  type CommentId = Nat;
  type ConversationId = Text;
  type MessageId = Nat;

  public type UserProfile = {
    displayName : Text;
    handle : Text;
    bio : Text;
    avatar : ?Storage.ExternalBlob;
    followersCount : Nat;
    followingCount : Nat;
    postsCount : Nat;
  };

  public type Post = {
    id : PostId;
    author : Principal;
    caption : Text;
    image : ?Storage.ExternalBlob;
    video : ?Storage.ExternalBlob;
    timestamp : Time.Time;
    likesCount : Nat;
    commentsCount : Nat;
  };

  public type Comment = {
    id : CommentId;
    postId : PostId;
    author : Principal;
    content : Text;
    timestamp : Time.Time;
  };

  public type Message = {
    id : MessageId;
    sender : Principal;
    recipient : Principal;
    content : Text;
    timestamp : Time.Time;
  };

  public type ConversationSummary = {
    id : ConversationId;
    participant : Principal;
    lastMessage : ?Message;
    messageCount : Nat;
  };

  module UserProfile {
    public func compare(a : UserProfile, b : UserProfile) : Order.Order {
      Text.compare(a.displayName, b.displayName);
    };
  };

  module Post {
    public func compareByTimestamp(a : Post, b : Post) : Order.Order {
      Int.compare(b.timestamp, a.timestamp); // Reverse chronological
    };
  };

  module Message {
    public func compareByTimestamp(a : Message, b : Message) : Order.Order {
      Int.compare(b.timestamp, a.timestamp);
    };
  };

  // Persistent Data Stores
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let userProfiles = Map.empty<Principal, UserProfile>();
  let posts = Map.empty<PostId, Post>();
  var nextPostId = 1;
  let comments = Map.empty<CommentId, Comment>();
  var nextCommentId = 1;
  let followers = Map.empty<Principal, Set.Set<Principal>>();
  let following = Map.empty<Principal, Set.Set<Principal>>();
  let likes = Map.empty<PostId, Set.Set<Principal>>();
  let conversations = Map.empty<ConversationId, {
    participant1 : Principal;
    participant2 : Principal;
    messages : List.List<Message>;
  }>();
  var nextMessageId = 1;

  // Helper type for conversation record
  type ConversationRecord = {
    participant1 : Principal;
    participant2 : Principal;
    messages : List.List<Message>;
  };

  // Authentication (using anonymous guest system)
  public shared ({ caller }) func getCurrentUser() : async Principal {
    caller;
  };

  // Profile Management - Required by frontend
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access their profile");
    };
    userProfiles.get(caller); // Simply return the profile, null if not foun
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    userProfiles.get(user); // Return whatever is found, no errors
  };

  // Profile Management - Legacy function with authorization
  public shared ({ caller }) func createOrUpdateProfile(displayName : Text, handle : Text, bio : Text, avatar : ?Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create or update profiles");
    };

    switch (userProfiles.get(caller)) {
      case (null) {
        let newProfile : UserProfile = {
          displayName;
          handle;
          bio;
          avatar;
          followersCount = 0;
          followingCount = 0;
          postsCount = 0;
        };
        userProfiles.add(caller, newProfile);
      };
      case (?existing) {
        let updatedProfile : UserProfile = {
          existing with displayName; handle; bio; avatar;
        };
        userProfiles.add(caller, updatedProfile);
      };
    };
  };

  // Follow/Unfollow
  public shared ({ caller }) func follow(userToFollow : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can follow others");
    };

    if (caller == userToFollow) {
      return;
    };

    let userFollowers = switch (followers.get(userToFollow)) {
      case (null) { Set.empty<Principal>() };
      case (?existing) { existing };
    };

    if (userFollowers.contains(caller)) {
      return;
    };

    userFollowers.add(caller);
    followers.add(userToFollow, userFollowers);

    let callerFollowing = switch (following.get(caller)) {
      case (null) { Set.empty<Principal>() };
      case (?existing) { existing };
    };
    callerFollowing.add(userToFollow);
    following.add(caller, callerFollowing);

    updateFollowerCounts(userToFollow, caller);
  };

  public shared ({ caller }) func unfollow(userToUnfollow : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unfollow others");
    };

    let userFollowers = switch (followers.get(userToUnfollow)) {
      case (null) { Set.empty<Principal>() };
      case (?existing) { existing };
    };
    userFollowers.remove(caller);
    followers.add(userToUnfollow, userFollowers);

    let callerFollowing = switch (following.get(caller)) {
      case (null) { Set.empty<Principal>() };
      case (?existing) { existing };
    };
    callerFollowing.remove(userToUnfollow);
    following.add(caller, callerFollowing);

    updateFollowerCounts(userToUnfollow, caller);
  };

  public query ({ caller }) func isFollowing(user : Principal, target : Principal) : async Bool {
    // Allow anyone to check follow status (public data)
    switch (following.get(user)) {
      case (null) { false };
      case (?userFollowing) { userFollowing.contains(target) };
    };
  };

  func updateFollowerCounts(user : Principal, caller : Principal) {
    switch (userProfiles.get(user)) {
      case (?userProfile) {
        let userFollowers = switch (followers.get(user)) {
          case (null) { Set.empty<Principal>() };
          case (?existing) { existing };
        };
        let updatedUserProfile = {
          userProfile with followersCount = userFollowers.size();
        };
        userProfiles.add(user, updatedUserProfile);
      };
      case (null) {};
    };

    switch (userProfiles.get(caller)) {
      case (?callerProfile) {
        let callerFollowing = switch (following.get(caller)) {
          case (null) { Set.empty<Principal>() };
          case (?existing) { existing };
        };
        let updatedCallerProfile = {
          callerProfile with followingCount = callerFollowing.size();
        };
        userProfiles.add(caller, updatedCallerProfile);
      };
      case (null) {};
    };
  };

  // Posts
  public shared ({ caller }) func createPost(caption : Text, image : ?Storage.ExternalBlob) : async PostId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create posts");
    };

    let postId = nextPostId;
    nextPostId += 1;
    let newPost : Post = {
      id = postId;
      author = caller;
      caption;
      image;
      video = null;
      timestamp = Time.now();
      likesCount = 0;
      commentsCount = 0;
    };
    posts.add(postId, newPost);

    switch (userProfiles.get(caller)) {
      case (?profile) {
        let updatedProfile = {
          profile with postsCount = profile.postsCount + 1;
        };
        userProfiles.add(caller, updatedProfile);
      };
      case (null) {};
    };

    postId;
  };

  // New method: Create post with video support
  public shared ({ caller }) func createPostWithVideo(caption : Text, image : ?Storage.ExternalBlob, video : ?Storage.ExternalBlob) : async PostId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create posts");
    };

    let postId = nextPostId;
    nextPostId += 1;
    let newPost : Post = {
      id = postId;
      author = caller;
      caption;
      image;
      video;
      timestamp = Time.now();
      likesCount = 0;
      commentsCount = 0;
    };
    posts.add(postId, newPost);

    switch (userProfiles.get(caller)) {
      case (?profile) {
        let updatedProfile = {
          profile with postsCount = profile.postsCount + 1;
        };
        userProfiles.add(caller, updatedProfile);
      };
      case (null) {};
    };

    postId;
  };

  public query ({ caller }) func getPost(postId : PostId) : async ?Post {
    // Allow anyone to view posts (public data)
    posts.get(postId);
  };

  public query ({ caller }) func getUserPosts(user : Principal, offset : Nat, limit : Nat) : async [Post] {
    // Allow anyone to view user posts (public data)
    let userPostsArray = posts.values().toArray().filter(
      func(post : Post) : Bool { post.author == user }
    );
    let sorted = userPostsArray.sort(Post.compareByTimestamp);
    let end = if (offset + limit > sorted.size()) { sorted.size() } else { offset + limit };
    sorted.sliceToArray(offset, end);
  };

  public query ({ caller }) func getHomeFeed(user : Principal, offset : Nat, limit : Nat) : async [Post] {
    // Allow anyone to view feeds (public data)
    let userFollowing = switch (following.get(user)) {
      case (null) { Set.empty<Principal>() };
      case (?existing) { existing };
    };

    let feedPosts = posts.values().toArray().filter(
      func(post : Post) : Bool {
        post.author == user or userFollowing.contains(post.author)
      }
    );

    let sorted = feedPosts.sort(Post.compareByTimestamp);
    let end = if (offset + limit > sorted.size()) { sorted.size() } else { offset + limit };
    sorted.sliceToArray(offset, end);
  };

  // New: Global Feed - Returns all posts in reverse chronological order
  public query ({ caller }) func getGlobalFeed(offset : Nat, limit : Nat) : async [Post] {
    let postsArray = posts.values().toArray();
    let sorted = postsArray.sort(Post.compareByTimestamp);

    let end = if (offset + limit > sorted.size()) { sorted.size() } else { offset + limit };
    sorted.sliceToArray(offset, end);
  };

  // Likes
  public shared ({ caller }) func likePost(postId : PostId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like posts");
    };

    switch (posts.get(postId)) {
      case (null) {};
      case (?post) {
        let postLikes = switch (likes.get(postId)) {
          case (null) { Set.empty<Principal>() };
          case (?existing) { existing };
        };
        if (postLikes.contains(caller)) { return };
        postLikes.add(caller);
        likes.add(postId, postLikes);

        let updatedPost = {
          post with likesCount = postLikes.size();
        };
        posts.add(postId, updatedPost);
      };
    };
  };

  public shared ({ caller }) func unlikePost(postId : PostId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unlike posts");
    };

    switch (posts.get(postId)) {
      case (null) {};
      case (?post) {
        let postLikes = switch (likes.get(postId)) {
          case (null) { Set.empty<Principal>() };
          case (?existing) { existing };
        };
        if (not postLikes.contains(caller)) { return };
        postLikes.remove(caller);
        likes.add(postId, postLikes);

        let updatedPost = {
          post with likesCount = postLikes.size();
        };
        posts.add(postId, updatedPost);
      };
    };
  };

  // Comments
  public shared ({ caller }) func addComment(postId : PostId, content : Text) : async CommentId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add comments");
    };

    switch (posts.get(postId)) {
      case (null) { 0 };
      case (?post) {
        let commentId = nextCommentId;
        nextCommentId += 1;
        let newComment : Comment = {
          id = commentId;
          postId;
          author = caller;
          content;
          timestamp = Time.now();
        };
        comments.add(commentId, newComment);

        let updatedPost = {
          post with commentsCount = post.commentsCount + 1;
        };
        posts.add(postId, updatedPost);

        commentId;
      };
    };
  };

  public query ({ caller }) func getPostComments(postId : PostId, offset : Nat, limit : Nat) : async [Comment] {
    // Allow anyone to view comments (public data)
    let postComments = comments.values().toArray().filter(
      func(comment : Comment) : Bool { comment.postId == postId }
    );
    let end = if (offset + limit > postComments.size()) { postComments.size() } else { offset + limit };
    postComments.sliceToArray(offset, end);
  };

  // Search
  public query ({ caller }) func searchUsers(searchTerm : Text, offset : Nat, limit : Nat) : async [UserProfile] {
    // Allow anyone to search users (public data)
    let matchingUsers = userProfiles.values().toArray().filter(
      func(profile : UserProfile) : Bool {
        profile.displayName.contains(#text searchTerm) or profile.handle.contains(#text searchTerm);
      }
    );
    let end = if (offset + limit > matchingUsers.size()) { matchingUsers.size() } else { offset + limit };
    matchingUsers.sliceToArray(offset, end);
  };

  public query ({ caller }) func searchPosts(searchTerm : Text, offset : Nat, limit : Nat) : async [Post] {
    // Allow anyone to search posts (public data)
    let matchingPosts = posts.values().toArray().filter(
      func(post : Post) : Bool {
        post.caption.contains(#text searchTerm);
      }
    );
    let end = if (offset + limit > matchingPosts.size()) { matchingPosts.size() } else { offset + limit };
    matchingPosts.sliceToArray(offset, end);
  };

  // Direct Messaging (1:1)
  // Deterministic conversation ID based on participants
  func getConversationId(participant1 : Principal, participant2 : Principal) : ConversationId {
    if (participant1.toText() < participant2.toText()) {
      participant1.toText() # "-" # participant2.toText();
    } else {
      participant2.toText() # "-" # participant1.toText();
    };
  };

  // Send message
  public shared ({ caller }) func sendMessage(recipient : Principal, content : Text) : async MessageId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };

    if (caller == recipient) {
      Runtime.trap("Cannot send messages to yourself");
    };

    let conversationId = getConversationId(caller, recipient);
    let messageId = nextMessageId;
    nextMessageId += 1;

    let newMessage : Message = {
      id = messageId;
      sender = caller;
      recipient;
      content;
      timestamp = Time.now();
    };

    switch (conversations.get(conversationId)) {
      case (null) {
        let newConversation : ConversationRecord = {
          participant1 = caller;
          participant2 = recipient;
          messages = List.empty<Message>();
        };
        newConversation.messages.add(newMessage);
        conversations.add(conversationId, newConversation);
      };
      case (?existing) {
        existing.messages.add(newMessage);
      };
    };

    messageId;
  };

  // Get conversation summaries (inbox)
  public query ({ caller }) func getConversations() : async [ConversationSummary] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can fetch conversations");
    };

    conversations.entries().toArray().foldLeft(
      List.empty<ConversationSummary>(),
      func(acc, (_convId, conversation)) {
        let filteredMessages = conversation.messages.toArray().filter(
          func(m) { m.sender == caller or m.recipient == caller }
        );
        if (filteredMessages.size() > 0) {
          let ?lastMessage = filteredMessages.reverse().values().next() else {
            return acc;
          };
          let participant = if (caller == conversation.participant1) {
            conversation.participant2;
          } else { conversation.participant1 };
          let summary : ConversationSummary = {
            id = getConversationId(conversation.participant1, conversation.participant2);
            participant;
            lastMessage = ?lastMessage;
            messageCount = filteredMessages.size();
          };
          acc.add(summary);
        };
        acc;
      },
    ).toArray();
  };

  // Get messages for a conversation (paginated, chronological order)
  // SECURITY FIX: Verify caller is a participant in the requested conversation
  public query ({ caller }) func getMessages(participant : Principal, offset : Nat, limit : Nat) : async [Message] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can fetch messages");
    };

    // SECURITY: Verify the caller is actually part of this conversation
    let conversationId = getConversationId(caller, participant);

    switch (conversations.get(conversationId)) {
      case (null) { [] };
      case (?conversation) {
        // Double-check: only return messages where caller is sender or recipient
        let filteredMessages = conversation.messages.toArray().filter(
          func(m) {
            (m.sender == caller and m.recipient == participant) or
            (m.sender == participant and m.recipient == caller)
          }
        );
        let start = if (offset > filteredMessages.size()) { filteredMessages.size() } else { offset };
        let end = if (offset + limit > filteredMessages.size()) {
          filteredMessages.size();
        } else { offset + limit };
        filteredMessages.sliceToArray(start, end);
      };
    };
  };

  // Get unread messages count
  public query ({ caller }) func getUnreadMessagesCount() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can fetch unread count");
    };

    // IC backend currently cannot persist unread state,
    // so always returns 0 (placeholder for potential future feature)
    0;
  };
};
