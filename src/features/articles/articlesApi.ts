import {apiRequest} from '../../services/apiClient';
import type {SpaceArticle, SpaceArticleListResponse} from './types';

const SPACEFLIGHT_BASE_URL = 'https://api.spaceflightnewsapi.net/v4';

export const ARTICLES_PAGE_SIZE = 12;

export async function fetchArticlesPage(
  offset: number,
  limit: number = ARTICLES_PAGE_SIZE,
): Promise<SpaceArticleListResponse> {
  const url = `${SPACEFLIGHT_BASE_URL}/articles/?limit=${limit}&offset=${offset}`;
  return apiRequest<SpaceArticleListResponse>(url, {method: 'GET'});
}

export async function fetchArticleById(id: number): Promise<SpaceArticle> {
  const url = `${SPACEFLIGHT_BASE_URL}/articles/${id}/`;
  return apiRequest<SpaceArticle>(url, {method: 'GET'});
}
