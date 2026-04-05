import Principal "mo:core/Principal";
import Nat "mo:core/Nat";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  type UserProfile = {
    displayName : Text;
  };

  type SavedPost = {
    id : Nat;
    title : Text;
    body : Text;
    author : Principal;
    timestamp : Time.Time;
    likeCount : Nat;
    deleted : Bool;
  };

  module SavedPost {
    public func compare(p1 : SavedPost, p2 : SavedPost) : Order.Order {
      Nat.compare(p1.id, p2.id);
    };
  };

  type Post = {
    id : Nat;
    title : Text;
    body : Text;
    author : Principal;
    timestamp : Time.Time;
    likeCount : Nat;
    deleted : Bool;
  };

  type PostInput = {
    title : Text;
    body : Text;
  };

  type Report = {
    reporter : Principal;
    postId : Nat;
    reason : Text;
    timestamp : Time.Time;
    resolved : Bool;
  };

  type ReportResponse = {
    postId : Nat;
    reason : Text;
    timestamp : Time.Time;
  };

  type PostResponse = {
    id : Nat;
    title : Text;
    body : Text;
    author : Principal;
    timestamp : Time.Time;
    likeCount : Nat;
    likedByCaller : Bool;
    deleted : Bool;
  };

  // Actor state
  var postIdCounter = 0;

  let posts = Map.empty<Nat, SavedPost>();
  let reports = Map.empty<Nat, Report>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let likesArray = Map.empty<Nat, Map.Map<Principal, Bool>>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public shared ({ caller }) func createPost(postInput : PostInput) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create posts");
    };
    let postId = postIdCounter;
    postIdCounter += 1;

    let post : SavedPost = {
      id = postId;
      title = postInput.title;
      body = postInput.body;
      author = caller;
      timestamp = Time.now();
      likeCount = 0;
      deleted = false;
    };

    posts.add(postId, post);

    postId;
  };

  public shared ({ caller }) func likePost(postId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like posts");
    };

    let post = switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) { post };
    };

    if (post.deleted) {
      Runtime.trap("Cannot like deleted post");
    };

    let currentLikes = switch (likesArray.get(postId)) {
      case (null) { Map.empty<Principal, Bool>() };
      case (?likes) { likes };
    };

    if (currentLikes.containsKey(caller)) {
      Runtime.trap("User has already liked this post");
    };

    currentLikes.add(caller, true);

    let likeCount = currentLikes.size();
    posts.add(postId, { post with likeCount });

    likesArray.add(postId, currentLikes);

    true;
  };

  public shared ({ caller }) func unlikePost(postId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unlike posts");
    };

    let post = switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) { post };
    };

    let currentLikes = switch (likesArray.get(postId)) {
      case (null) { Map.empty<Principal, Bool>() };
      case (?likes) { likes };
    };

    if (not currentLikes.containsKey(caller)) {
      Runtime.trap("User has not liked this post");
    };

    currentLikes.remove(caller);

    let likeCount = currentLikes.size();
    posts.add(postId, { post with likeCount });

    likesArray.add(postId, currentLikes);

    true;
  };

  public query ({ caller }) func hasLiked(postId : Nat) : async Bool {
    let currentLikes = switch (likesArray.get(postId)) {
      case (null) { Map.empty<Principal, Bool>() };
      case (?likes) { likes };
    };

    currentLikes.containsKey(caller);
  };

  public shared ({ caller }) func reportPost(postId : Nat, reason : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can report posts");
    };

    ignore switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (_) {};
    };

    let report : Report = {
      reporter = caller;
      postId;
      reason;
      timestamp = Time.now();
      resolved = false;
    };

    reports.add(postId, report);
  };

  public shared ({ caller }) func resolveReport(postId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can resolve reports");
    };

    let report = switch (reports.get(postId)) {
      case (null) { Runtime.trap("Report not found") };
      case (?report) { report };
    };

    reports.add(postId, { report with resolved = true });
  };

  public query ({ caller }) func getReports() : async [ReportResponse] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view reports");
    };

    reports.values().toArray().map(
      func(report) {
        {
          postId = report.postId;
          reason = report.reason;
          timestamp = report.timestamp;
        };
      }
    );
  };

  public shared ({ caller }) func deletePost(postId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete posts");
    };
    let post = switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) { post };
    };

    posts.add(postId, { post with deleted = true });
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func setDisplayName(displayName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can set display name");
    };
    let profile : UserProfile = {
      displayName;
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getDisplayName(user : Principal) : async ?Text {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user).map(func(profile) { profile.displayName });
  };

  public query ({ caller }) func getFeed() : async [PostResponse] {
    posts.values().toArray().filter(func(p) { not p.deleted }).map(
      func(post) {
        {
          id = post.id;
          title = post.title;
          body = post.body;
          author = post.author;
          timestamp = post.timestamp;
          likeCount = post.likeCount;
          likedByCaller = switch (likesArray.get(post.id)) {
            case (null) { false };
            case (?likes) { likes.containsKey(caller) };
          };
          deleted = post.deleted;
        };
      }
    );
  };
};
