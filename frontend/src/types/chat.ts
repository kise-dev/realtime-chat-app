export type Message = {
  id: number;
  username: string;
  text: string;
  createdAt: string;
};

export type Presence = {
  onlineCount: number;
  users: string[];
};
