"""Matplotlib backend that sends every figure to the page."""
from matplotlib.backend_bases import FigureManagerBase as FigureManager
from matplotlib.backends.backend_agg import FigureCanvasAgg as FigureCanvas


def show(*args, block=None, **kwargs):
    import pyde_runner
    pyde_runner.show_figures(close=block is not False)
