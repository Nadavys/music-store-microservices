from datetime import datetime
from decimal import Decimal
from typing import Optional

from sqlalchemy import ForeignKey, Identity, Numeric, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class Artist(Base):
    __tablename__ = "artist"

    artist_id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    name: Mapped[Optional[str]] = mapped_column(String(120))

    albums: Mapped[list["Album"]] = relationship(back_populates="artist")


class Album(Base):
    __tablename__ = "album"

    album_id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    title: Mapped[str] = mapped_column(String(160))
    artist_id: Mapped[int] = mapped_column(ForeignKey("artist.artist_id"))

    artist: Mapped["Artist"] = relationship(back_populates="albums")
    tracks: Mapped[list["Track"]] = relationship(back_populates="album")


class Employee(Base):
    __tablename__ = "employee"

    employee_id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    last_name: Mapped[str] = mapped_column(String(20))
    first_name: Mapped[str] = mapped_column(String(20))
    title: Mapped[Optional[str]] = mapped_column(String(30))
    reports_to: Mapped[Optional[int]] = mapped_column(ForeignKey("employee.employee_id"))
    birth_date: Mapped[Optional[datetime]]
    hire_date: Mapped[Optional[datetime]]
    address: Mapped[Optional[str]] = mapped_column(String(70))
    city: Mapped[Optional[str]] = mapped_column(String(40))
    state: Mapped[Optional[str]] = mapped_column(String(40))
    country: Mapped[Optional[str]] = mapped_column(String(40))
    postal_code: Mapped[Optional[str]] = mapped_column(String(10))
    phone: Mapped[Optional[str]] = mapped_column(String(24))
    fax: Mapped[Optional[str]] = mapped_column(String(24))
    email: Mapped[Optional[str]] = mapped_column(String(60))

    manager: Mapped[Optional["Employee"]] = relationship(remote_side="Employee.employee_id")
    customers: Mapped[list["Customer"]] = relationship(back_populates="support_rep")


class Customer(Base):
    __tablename__ = "customer"

    customer_id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    first_name: Mapped[str] = mapped_column(String(40))
    last_name: Mapped[str] = mapped_column(String(20))
    company: Mapped[Optional[str]] = mapped_column(String(80))
    address: Mapped[Optional[str]] = mapped_column(String(70))
    city: Mapped[Optional[str]] = mapped_column(String(40))
    state: Mapped[Optional[str]] = mapped_column(String(40))
    country: Mapped[Optional[str]] = mapped_column(String(40))
    postal_code: Mapped[Optional[str]] = mapped_column(String(10))
    phone: Mapped[Optional[str]] = mapped_column(String(24))
    fax: Mapped[Optional[str]] = mapped_column(String(24))
    email: Mapped[str] = mapped_column(String(60))
    support_rep_id: Mapped[Optional[int]] = mapped_column(ForeignKey("employee.employee_id"))

    support_rep: Mapped[Optional["Employee"]] = relationship(back_populates="customers")
    invoices: Mapped[list["Invoice"]] = relationship(back_populates="customer")


class Genre(Base):
    __tablename__ = "genre"

    genre_id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    name: Mapped[Optional[str]] = mapped_column(String(120))

    tracks: Mapped[list["Track"]] = relationship(back_populates="genre")


class MediaType(Base):
    __tablename__ = "media_type"

    media_type_id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    name: Mapped[Optional[str]] = mapped_column(String(120))

    tracks: Mapped[list["Track"]] = relationship(back_populates="media_type")


class Track(Base):
    __tablename__ = "track"

    track_id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    album_id: Mapped[Optional[int]] = mapped_column(ForeignKey("album.album_id"))
    media_type_id: Mapped[int] = mapped_column(ForeignKey("media_type.media_type_id"))
    genre_id: Mapped[Optional[int]] = mapped_column(ForeignKey("genre.genre_id"))
    composer: Mapped[Optional[str]] = mapped_column(String(220))
    milliseconds: Mapped[int]
    bytes: Mapped[Optional[int]]
    unit_price: Mapped[Decimal] = mapped_column(Numeric(10, 2))

    album: Mapped[Optional["Album"]] = relationship(back_populates="tracks")
    media_type: Mapped["MediaType"] = relationship(back_populates="tracks")
    genre: Mapped[Optional["Genre"]] = relationship(back_populates="tracks")
    invoice_lines: Mapped[list["InvoiceLine"]] = relationship(back_populates="track")
    playlists: Mapped[list["PlaylistTrack"]] = relationship(back_populates="track")


class Invoice(Base):
    __tablename__ = "invoice"

    invoice_id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    customer_id: Mapped[int] = mapped_column(ForeignKey("customer.customer_id"))
    invoice_date: Mapped[datetime]
    billing_address: Mapped[Optional[str]] = mapped_column(String(70))
    billing_city: Mapped[Optional[str]] = mapped_column(String(40))
    billing_state: Mapped[Optional[str]] = mapped_column(String(40))
    billing_country: Mapped[Optional[str]] = mapped_column(String(40))
    billing_postal_code: Mapped[Optional[str]] = mapped_column(String(10))
    total: Mapped[Decimal] = mapped_column(Numeric(10, 2))

    customer: Mapped["Customer"] = relationship(back_populates="invoices")
    lines: Mapped[list["InvoiceLine"]] = relationship(back_populates="invoice")

    def __repr__(self) -> str:
        return f"Invoice(id={self.invoice_id}, customer_id={self.customer_id}, total={self.total})"

    def to_dict(self) -> dict:
        return {
            "invoice_id": self.invoice_id,
            "customer_id": self.customer_id,
            "customer_name": f"{self.customer.first_name} {self.customer.last_name}" if self.customer else None,
            "invoice_date": self.invoice_date.isoformat(),
            "billing_address": self.billing_address,
            "billing_city": self.billing_city,
            "billing_state": self.billing_state,
            "billing_country": self.billing_country,
            "billing_postal_code": self.billing_postal_code,
            "total": str(self.total),
            "lines": [
                {
                    "invoice_line_id": line.invoice_line_id,
                    "track_id": line.track_id,
                    "track_name": line.track.name if line.track else None,
                    "artist": line.track.album.artist.name if line.track and line.track.album else None,
                    "unit_price": str(line.unit_price),
                    "quantity": line.quantity,
                }
                for line in self.lines
            ],
        }


class InvoiceLine(Base):
    __tablename__ = "invoice_line"

    invoice_line_id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    invoice_id: Mapped[int] = mapped_column(ForeignKey("invoice.invoice_id"))
    track_id: Mapped[int] = mapped_column(ForeignKey("track.track_id"))
    unit_price: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    quantity: Mapped[int]

    invoice: Mapped["Invoice"] = relationship(back_populates="lines")
    track: Mapped["Track"] = relationship(back_populates="invoice_lines")


class Playlist(Base):
    __tablename__ = "playlist"

    playlist_id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    name: Mapped[Optional[str]] = mapped_column(String(120))

    tracks: Mapped[list["PlaylistTrack"]] = relationship(back_populates="playlist")


class PlaylistTrack(Base):
    __tablename__ = "playlist_track"

    playlist_id: Mapped[int] = mapped_column(ForeignKey("playlist.playlist_id"), primary_key=True)
    track_id: Mapped[int] = mapped_column(ForeignKey("track.track_id"), primary_key=True)

    playlist: Mapped["Playlist"] = relationship(back_populates="tracks")
    track: Mapped["Track"] = relationship(back_populates="playlists")
