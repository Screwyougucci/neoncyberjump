use gloo_net::http::Request;
use serde::Deserialize;
use std::collections::HashSet;
use wasm_bindgen::prelude::*;
use web_sys::{HtmlInputElement, HtmlIFrameElement};
use yew::prelude::*;

#[derive(Clone, Debug, Deserialize, PartialEq)]
struct Game {
    id: u32,
    name: String,
    #[serde(default)] tags: Vec<String>,
    #[serde(default)] category: String,
    path: String,
    #[serde(default)] thumbnail: String,
    #[serde(default, rename = "externalAsset")] external_asset: bool,
    #[serde(default)] source: String,
}
#[derive(Deserialize)]
struct Catalog { games: Vec<Game> }

fn local_host() -> bool {
    web_sys::window().and_then(|w| w.location().hostname().ok())
        .map(|h| h == "127.0.0.1" || h == "localhost").unwrap_or(false)
}
fn asset(path: &str, external: bool) -> String {
    if path.starts_with("http://") || path.starts_with("https://") { return path.to_string(); }
    let base = if external { if local_host() { "http://127.0.0.1:8788" } else { "https://hypackellite.github.io" } }
        else { "" };
    format!("{base}{path}")
}
fn category(game: &Game) -> &'static str {
    let text = format!("{} {} {}", game.name, game.category, game.tags.join(" ")).to_lowercase();
    if ["2 player","2-player","duo","fireboy","soccer random","boxing random"].iter().any(|x|text.contains(x)) { "2 Player" }
    else if ["racing","car","slope","road","traffic","drive mad","rocket","rider","drift"].iter().any(|x|text.contains(x)) { "Racing" }
    else if ["riddle","2048","block","snake","puzzle","cookie clicker"].iter().any(|x|text.contains(x)) { "Puzzle" }
    else if ["gun","shooter","quake","fnaf","combat","battle","superhot","zombie","tanks","archer"].iter().any(|x|text.contains(x)) { "Action" }
    else { "Arcade" }
}
#[function_component(Arcade)]
fn arcade() -> Html {
    let games = use_state(Vec::<Game>::new);
    let query = use_state(String::new);
    let selected = use_state(|| "All".to_string());
    let favorites = use_state(HashSet::<u32>::new);
    let playing = use_state(|| None::<Game>);
    {
        let games=games.clone();
        use_effect_with((), move |_| {
            wasm_bindgen_futures::spawn_local(async move {
                if let Ok(resp)=Request::get("games.json").send().await {
                    if let Ok(data)=resp.json::<Catalog>().await { games.set(data.games); }
                }
            });
            || ()
        });
    }
    let onsearch = { let query=query.clone(); Callback::from(move |e: InputEvent| {
        let input: HtmlInputElement=e.target_unchecked_into(); query.set(input.value());
    })};
    let categories=["All","Arcade","Action","Puzzle","Racing","2 Player","Favorites"];
    let visible:Vec<Game>=games.iter().filter(|g| {
        let q=query.to_lowercase();
        let qok=q.is_empty() || g.name.to_lowercase().contains(&q) || g.tags.iter().any(|t|t.to_lowercase().contains(&q));
        let cok=selected.as_str()=="All" || (selected.as_str()=="Favorites" && favorites.contains(&g.id)) || category(g)==selected.as_str();
        qok && cok
    }).cloned().collect();
    let close={let playing=playing.clone();Callback::from(move |_|playing.set(None))};
    html! {
      <main class="rust-arcade">
        <header class="rust-hero"><span>{"GC ARCADE · COMMUNITY LIBRARY"}</span><h2>{"Pick a game."}<br/><em>{"Make it a good one."}</em></h2><p>{"127 Hypackel games and 107 games from your collection."}</p></header>
        <div class="rust-tools"><input type="search" placeholder="Search 234 games…" aria-label="Search games" value={(*query).clone()} oninput={onsearch}/><span>{format!("{} GAMES",visible.len())}</span></div>
        <nav class="rust-categories">{for categories.iter().map(|c|{let selected=selected.clone();let value=(*c).to_string();let active=selected.as_str()==*c;html!{<button class={if active {"rust-chip active"} else {"rust-chip"}} onclick={Callback::from(move |_|selected.set(value.clone()))}>{c.to_string()}</button>}})}</nav>
        <section class="rust-grid">{for visible.iter().map(|game|{
          let id=game.id;let title=game.name.clone();let url=asset(&game.path,game.external_asset);
          let thumb=asset(&game.thumbnail,game.external_asset);
          let playing=playing.clone();let favorites=favorites.clone();let selected=selected.clone();
          let is_fav=favorites.contains(&id);
          html!{<article class="rust-card">
             <button class="rust-play" aria-label={format!("Play {title}")} onclick={Callback::from(move |_|playing.set(Some(game.clone())))}>
               <span class="rust-art"><img loading="lazy" src={thumb} alt=""/><b>{"▶"}</b></span><span class="rust-name">{title.clone()}</span><small>{category(game)}</small>
             </button>
             <button class="rust-favorite" aria-label="Toggle favorite" aria-pressed={is_fav.to_string()} onclick={Callback::from(move |_|{let mut next=(*favorites).clone();if !next.insert(id){next.remove(&id);}favorites.set(next);})}>{if is_fav {"★"} else {"☆"}}</button>
          </article>}
        })}</section>
        if let Some(game)=(*playing).as_ref() {
          <div class="rust-modal" role="presentation" onclick={close.clone()}>
            <div class="rust-player" role="dialog" aria-modal="true" aria-label={game.name.clone()} onclick={Callback::from(|e:MouseEvent|e.stop_propagation())}>
             <header><strong>{game.name.clone()}</strong><a href={asset(&game.path,game.external_asset)} target="_blank" rel="noopener">{"Open original ↗"}</a><button onclick={close}>{"Close"}</button></header>
             <iframe title={game.name.clone()} src={asset(&game.path,game.external_asset)} allow="fullscreen; autoplay; gamepad" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation"/>
            </div>
          </div>
        }
        if games.is_empty() { <p class="rust-loading">{"Loading the GC library…"}</p> }
      </main>
    }
}
#[wasm_bindgen(start)]
pub fn start() -> Result<(), JsValue> {
    let root=web_sys::window().and_then(|w|w.document()).and_then(|d|d.get_element_by_id("arcade-rust-app"))
        .ok_or_else(||JsValue::from_str("Missing #arcade-rust-app mount point"))?;
    yew::Renderer::<Arcade>::with_root(root).render();
    Ok(())
}
