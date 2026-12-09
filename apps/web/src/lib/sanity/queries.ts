/* GROQ queries. Section objects are stored in the exact shape the components
   consume, so projections only add the resolved fields (posts, categories). */

const POST_CARD = /* groq */ `
  _id, title, "slug": slug.current, tag, readTime, publishedAt, author, authorRole, excerpt, image
`;

const ALL_POSTS = /* groq */ `*[_type == "post" && defined(slug.current)] | order(publishedAt desc)`;

const SECTIONS = /* groq */ `
  sections[]{
    ...,
    _type == "journalStrip" => { "posts": ${ALL_POSTS}[0...12]{ ${POST_CARD} } },
    _type == "postGrid" => { "posts": ${ALL_POSTS}{ ${POST_CARD} } },
    _type == "featuredPost" => {
      "post": coalesce(post->, ${ALL_POSTS}[0]){ ${POST_CARD} }
    },
    _type == "menuBoard" => {
      "categories": categories[]->{
        _id, title, "slug": slug.current, tone, description, "subtitle": hero.subtitle,
        "items": items[]->{
          "_key": _id, "name": title, description, image, orderUrl, price, calories, allergens, pairsWith
        }
      }
    }
  }
`;

export const PAGE_QUERY = /* groq */ `
*[_type == "page" && slug.current == $slug][0]{
  _id, title, "slug": slug.current, navKey, seo, ${SECTIONS}
}`;

export const HOME_QUERY = /* groq */ `
*[_type == "homePage" && _id == "homePage"][0]{
  _id, title, "slug": "home", "navKey": "home", seo, ${SECTIONS}
}`;

export const PAGE_SLUGS_QUERY = /* groq */ `
*[_type == "page" && defined(slug.current)].slug.current`;

/** A `menuLink` → href: page path (+ #anchor), external URL, or the legacy plain `href`. */
const LINK_HREF = /* groq */ `coalesce(
  select(
    linkType == "external" => url,
    defined(page) => select(page->_type == "homePage" => "/", "/" + page->slug.current)
      + select(defined(anchor) => "#" + anchor, "")
  ),
  href
)`;

const MENU_LINK = /* groq */ `_key, label, "href": ${LINK_HREF}, newTab`;

/** A header link: a menu link plus how the editor wants it to look. */
const HEADER_LINK = /* groq */ `${MENU_LINK}, style, buttonColor, icon, externalArrow`;

export const SETTINGS_QUERY = /* groq */ `
*[_type == "siteSettings"][0]{
  ...,
  "navLinks": navLinks[]{ key, ${MENU_LINK} },
  "topBarLinks": topBarLinks[]{ ${HEADER_LINK} },
  "headerLinks": headerLinks[]{ ${HEADER_LINK} },
  "socialLinks": socialLinks[]{ _key, network, url },
  "rewardsLink": rewardsLink{ ${MENU_LINK} },
  "orderCta": orderCta{ ${MENU_LINK} },
  footer{
    ...,
    "columns": columns[]{ _key, heading, "links": links[]{ ${MENU_LINK} } },
    "legalLinks": legalLinks[]{ ${MENU_LINK} }
  }
}`;

export const POST_QUERY = /* groq */ `
*[_type == "post" && slug.current == $slug][0]{
  ${POST_CARD}, body,
  "related": ${ALL_POSTS}[slug.current != $slug][0...3]{ ${POST_CARD} }
}`;

export const POST_SLUGS_QUERY = /* groq */ `*[_type == "post" && defined(slug.current)].slug.current`;

/** The page editors built the blog archive on: the first page holding a "post grid" section. */
export const BLOG_INDEX_QUERY = /* groq */ `
*[_type == "page" && defined(slug.current) && "postGrid" in sections[]._type] | order(_createdAt asc)[0]{
  "path": "/" + slug.current, navKey, title
}`;
