from typing import Optional

from sqlalchemy.orm import joinedload

from db import get_session
from models import Album, Artist, Track


def get_tracks_with_album(search: Optional[str] = None) -> list[Track]:
    with get_session() as session:
        query = session.query(Track).options(
            joinedload(Track.album).joinedload(Album.artist),
            joinedload(Track.media_type),
            joinedload(Track.genre),
        )
        if search:
            query = query.join(Track.album).filter(
                Track.name.ilike(f"%{search}%")
                | Track.composer.ilike(f"%{search}%")
                | Album.title.ilike(f"%{search}%")
            )
        return query.all()


if __name__ == "__main__":
    for track in get_tracks_with_album("queen"):
        album_title = track.album.title if track.album else "No Album"
        genre_name = track.genre.name if track.genre else "No Genre"
        media_name = track.media_type.name if track.media_type else "No Media Type"
        print(
            f"  id={track.track_id}"
            f" | name={track.name}"
            f" | composer={track.composer}"
            f" | album={album_title}"
            f" | genre={genre_name}"
            f" | media_type={media_name}"
            f" | ms={track.milliseconds}"
            f" | bytes={track.bytes}"
            f" | price={track.unit_price}"
        )
