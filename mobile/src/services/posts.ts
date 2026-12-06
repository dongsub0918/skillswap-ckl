import { collection, deleteDoc, doc, increment, onSnapshot, query, serverTimestamp, updateDoc, where, writeBatch } from 'firebase/firestore';

import type { PostKind } from '@/domain/trade';

import { dataOf, toDate, type OnError, type Unsubscribe } from './convert';
import { db } from './firebase';

export type Post = {
  id: string;
  boardId: string;
  boardName: string;
  cityId: string | null;   // city board slug, 'remote', or null (not disclosed)
  cityName: string | null;
  kind: PostKind;
  title: string;
  description: string;
  price: number;
  authorId: string;
  authorName: string;
  createdAt: Date | null;
};

export type PostInput = Pick<Post, 'boardId' | 'boardName' | 'cityId' | 'cityName' | 'kind' | 'title' | 'description' | 'price'>;

/** All open posts. Boards and city feeds filter these on the device, which is fine at demo scale. */
export function subscribeOpenPosts(onChange: (posts: Post[]) => void, onError: OnError): Unsubscribe {
  return onSnapshot(query(collection(db, 'posts'), where('status', '==', 'open')), snapshot => onChange(snapshot.docs.map(item => {
    const data = dataOf(item);
    return {
      id: item.id,
      boardId: String(data.boardId),
      boardName: String(data.boardName ?? ''),
      cityId: (data.cityId as string | null) ?? null,
      cityName: (data.cityName as string | null) ?? null,
      kind: data.kind === 'request' ? 'request' : 'offer',
      title: String(data.title ?? ''),
      description: String(data.description ?? ''),
      price: Number(data.price ?? 0),
      authorId: String(data.authorId),
      authorName: String(data.authorName ?? ''),
      createdAt: toDate(data.createdAt),
    } satisfies Post;
  })), onError);
}

/** Creates a post and bumps its board's activity in the same batch. Returns the new post ID. */
export async function createPost(author: { id: string; name: string; mmr: number }, input: PostInput): Promise<string> {
  const postRef = doc(collection(db, 'posts'));
  const batch = writeBatch(db);
  batch.set(postRef, {
    ...input, authorId: author.id, authorName: author.name, authorMmr: author.mmr,
    status: 'open', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'boards', input.boardId), { postCount: increment(1), lastPostAt: serverTimestamp() });
  await batch.commit();
  return postRef.id;
}

export function updatePost(id: string, input: PostInput): Promise<void> {
  return updateDoc(doc(db, 'posts', id), { ...input, updatedAt: serverTimestamp() });
}

export function deletePost(id: string): Promise<void> {
  return deleteDoc(doc(db, 'posts', id));
}
